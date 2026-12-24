import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { canPersist } from "@/lib/store";

export const jsonError = (error, status) => NextResponse.json({ error }, { status });

/** Wraps an admin-only handler: checks the session, then turns crashes into a 500. */
export function adminOnly(handler, { writes = true } = {}) {
  return async (request) => {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!verifySession(token)) return jsonError("Please log in again", 401);
    if (writes && !canPersist) {
      return jsonError("Storage is not set up. Connect Upstash Redis (see README).", 503);
    }
    try {
      return await handler(request);
    } catch (error) {
      if (error instanceof SyntaxError) return jsonError("Invalid request", 400);
      console.error(`[${request.method} ${new URL(request.url).pathname}]`, error);
      return jsonError("Something went wrong on the server", 500);
    }
  };
}
