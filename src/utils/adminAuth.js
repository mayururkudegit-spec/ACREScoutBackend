import {
  createHmac,
  randomBytes,
  scrypt as callbackScrypt,
  timingSafeEqual
} from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(callbackScrypt);
const sessionCookieName = "acrescout_admin";
const sessionDurationSeconds = 8 * 60 * 60;
const passwordKeyLength = 64;

function getSessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters");
  }
  return secret;
}

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, passwordKeyLength);
  return `${salt.toString("base64url")}.${key.toString("base64url")}`;
}

export async function verifyPassword(password, passwordHash) {
  if (typeof passwordHash !== "string") return false;
  const [saltValue, keyValue, ...extra] = passwordHash.split(".");
  if (!saltValue || !keyValue || extra.length > 0) return false;

  const salt = Buffer.from(saltValue, "base64url");
  const storedKey = Buffer.from(keyValue, "base64url");
  if (salt.length !== 16 || storedKey.length !== passwordKeyLength) return false;

  const candidateKey = await scrypt(password, salt, passwordKeyLength);
  return timingSafeEqual(storedKey, candidateKey);
}

export function createSessionToken(adminId) {
  const payload = Buffer.from(JSON.stringify({
    sub: String(adminId),
    exp: Math.floor(Date.now() / 1000) + sessionDurationSeconds
  })).toString("base64url");
  const signature = createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifySessionToken(token) {
  if (typeof token !== "string") return null;
  const [payload, signature, ...extra] = token.split(".");
  if (!payload || !signature || extra.length > 0) return null;

  const expectedSignature = createHmac("sha256", getSessionSecret()).update(payload).digest();
  const suppliedSignature = Buffer.from(signature, "base64url");
  if (suppliedSignature.length !== expectedSignature.length || !timingSafeEqual(suppliedSignature, expectedSignature)) {
    return null;
  }

  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof claims.sub !== "string" || typeof claims.exp !== "number" || claims.exp <= Date.now() / 1000) {
      return null;
    }
    return { adminId: claims.sub };
  } catch {
    return null;
  }
}

export function setAdminSession(response, token) {
  response.cookie(sessionCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: sessionDurationSeconds * 1000,
    path: "/api"
  });
}

export function clearAdminSession(response) {
  response.clearCookie(sessionCookieName, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api"
  });
}

export function readAdminSession(request) {
  const cookie = (request.headers.cookie || "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${sessionCookieName}=`));
  return cookie ? verifySessionToken(cookie.slice(sessionCookieName.length + 1)) : null;
}
