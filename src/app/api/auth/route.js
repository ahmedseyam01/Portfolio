import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  checkCredentials,
  createSession,
  isAuthConfigured,
} from "@/lib/auth";
import { isRateLimited } from "@/lib/rate-limit";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body) return jsonError("Invalid request", 400);

  if (body.action === "logout") {
    const response = NextResponse.json({ success: true });
    response.cookies.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
    return response;
  }

  if (!isAuthConfigured()) {
    return jsonError("Login is not set up. Add the admin variables (see README).", 503);
  }
  if (await isRateLimited(request, "login", { limit: 10, windowSeconds: 900 })) {
    return jsonError("Too many attempts. Try again in 15 minutes.", 429);
  }
  if (!checkCredentials(body.username, body.password)) {
    return jsonError("Invalid credentials", 401);
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE, createSession(), {
    ...cookieOptions,
    maxAge: SESSION_MAX_AGE,
  });
  return response;
}
