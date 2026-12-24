import assert from "node:assert/strict";
import { test } from "node:test";
import { SESSION_MAX_AGE, checkCredentials, createSession, isAuthConfigured, verifySession } from "../src/lib/auth.js";

const env = { ADMIN_USERNAME: "tester", ADMIN_PASSWORD: "example-pass", SESSION_SECRET: "s".repeat(32) };

test("login only works with the right credentials", () => {
  assert.equal(checkCredentials("tester", "example-pass", env), true);
  assert.equal(checkCredentials("tester", "wrong", env), false);
  assert.equal(checkCredentials("other", "example-pass", env), false);
  assert.equal(checkCredentials(undefined, undefined, env), false);
});

test("login is closed when the variables are missing or the secret is short", () => {
  assert.equal(isAuthConfigured({}), false);
  assert.equal(checkCredentials(undefined, undefined, {}), false);
  assert.equal(isAuthConfigured({ ...env, SESSION_SECRET: "short" }), false);
});

test("a session is valid until it expires", () => {
  const now = 1_000_000;
  const token = createSession(env, now);
  assert.equal(verifySession(token, env, now), true);
  assert.equal(verifySession(token, env, now + SESSION_MAX_AGE * 1000), false);
});

test("forged and changed sessions are rejected", () => {
  const token = createSession(env);
  const [expires, signature] = token.split(".");
  for (const bad of ["authenticated", "", undefined, expires, `${Number(expires) + 1}.${signature}`, `${token}.x`]) {
    assert.equal(verifySession(bad, env), false);
  }
});

test("changing the password or the secret ends old sessions", () => {
  const token = createSession(env);
  assert.equal(verifySession(token, { ...env, ADMIN_PASSWORD: "new" }), false);
  assert.equal(verifySession(token, { ...env, SESSION_SECRET: "x".repeat(32) }), false);
});
