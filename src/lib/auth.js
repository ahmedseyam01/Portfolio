import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "admin_session";
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

const MIN_SECRET_LENGTH = 32;

/** True when the admin account is configured through environment variables. */
export function isAuthConfigured(env = process.env) {
  return Boolean(
    env.ADMIN_USERNAME &&
      env.ADMIN_PASSWORD &&
      env.SESSION_SECRET &&
      env.SESSION_SECRET.length >= MIN_SECRET_LENGTH
  );
}

// Compare digests so the timing does not depend on the length or content.
function safeEqual(a, b) {
  const digest = (value) => createHash("sha256").update(String(value)).digest();
  return timingSafeEqual(digest(a), digest(b));
}

// The credentials are part of the signature, so changing them logs everyone out.
function sign(expires, env) {
  return createHmac("sha256", env.SESSION_SECRET)
    .update(JSON.stringify([expires, env.ADMIN_USERNAME, env.ADMIN_PASSWORD]))
    .digest("base64url");
}

export function checkCredentials(username, password, env = process.env) {
  if (!isAuthConfigured(env)) return false;
  const userOk = safeEqual(username, env.ADMIN_USERNAME);
  const passwordOk = safeEqual(password, env.ADMIN_PASSWORD);
  return userOk && passwordOk;
}

export function createSession(env = process.env, now = Date.now()) {
  const expires = String(now + SESSION_MAX_AGE * 1000);
  return `${expires}.${sign(expires, env)}`;
}

export function verifySession(token, env = process.env, now = Date.now()) {
  if (!token || !isAuthConfigured(env)) return false;
  const [expires, signature, extra] = token.split(".");
  if (!signature || extra !== undefined || !/^\d+$/.test(expires)) return false;
  return safeEqual(signature, sign(expires, env)) && Number(expires) > now;
}
