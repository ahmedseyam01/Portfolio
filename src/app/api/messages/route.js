import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { adminOnly, jsonError } from "@/lib/api";
import { hasEmail, sendMessageEmail } from "@/lib/email";
import { isRateLimited } from "@/lib/rate-limit";
import { addMessage, canPersist, deleteMessage, listMessages, setMessageStatus } from "@/lib/store";
import { parseMessage } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const GET = adminOnly(async () => NextResponse.json(await listMessages()), { writes: false });

// Public: this is the contact form.
export async function POST(request) {
  const body = await request.json().catch(() => null);

  // Hidden field that only bots fill in. Pretend it worked.
  if (body?.website) return NextResponse.json({ message: "Message sent" }, { status: 201 });

  const { data, error } = parseMessage(body);
  if (error) return jsonError(error, 400);

  if (await isRateLimited(request, "contact", { limit: 5, windowSeconds: 3600 })) {
    return jsonError("Too many messages. Please try again later.", 429);
  }

  const message = { id: randomUUID(), ...data, date: new Date().toISOString(), status: "unread" };

  // One working channel is enough for the message to reach the owner.
  const channels = [];
  if (canPersist) channels.push(addMessage(message));
  if (hasEmail) channels.push(sendMessageEmail(message));
  const results = await Promise.allSettled(channels);
  for (const result of results) {
    if (result.status === "rejected") console.error("[POST /api/messages]", result.reason);
  }

  if (!results.some((result) => result.status === "fulfilled")) {
    return jsonError("Could not send your message. Please email me instead.", 503);
  }
  return NextResponse.json({ message: "Message sent" }, { status: 201 });
}

export const PATCH = adminOnly(async (request) => {
  const { id, status } = await request.json();
  if (typeof id !== "string" || !["read", "unread"].includes(status)) {
    return jsonError("Invalid request", 400);
  }
  if (!(await setMessageStatus(id, status))) return jsonError("Message not found", 404);
  return NextResponse.json({ success: true });
});

export const DELETE = adminOnly(async (request) => {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return jsonError("ID is required", 400);
  if (!(await deleteMessage(id))) return jsonError("Message not found", 404);
  return NextResponse.json({ success: true });
});
