import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createSessionToken,
  hashPassword,
  verifyPassword,
  verifySessionToken
} from "./adminAuth.js";

process.env.ADMIN_SESSION_SECRET = "test-session-secret-that-is-at-least-32-bytes";

test("password hashes verify only the original password", async () => {
  const passwordHash = await hashPassword("test-password-with-sufficient-length");
  assert.equal(await verifyPassword("test-password-with-sufficient-length", passwordHash), true);
  assert.equal(await verifyPassword("different-password", passwordHash), false);
});

test("admin session tokens verify and reject modified tokens", () => {
  const token = createSessionToken("admin-id");
  assert.deepEqual(verifySessionToken(token), { adminId: "admin-id" });
  assert.equal(verifySessionToken(`${token}x`), null);
});
