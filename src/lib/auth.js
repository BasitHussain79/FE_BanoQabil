import crypto from "crypto";
import { cookies } from "next/headers";
import { AUTH_SECRET, SESSION_COOKIE_NAME } from "./auth-constants";

/**
 * Auth Utility Functions (Server-Side Only)
 *
 * Uses Node's built-in `crypto` module to create HMAC-SHA256 signed tokens.
 * The token payload is Base64URL-encoded JSON + a cryptographic signature so
 * users cannot tamper with their session cookie in the browser.
 */

export { SESSION_COOKIE_NAME };

/**
 * Signs a user payload into a tamper-proof token string: "base64Payload.signature"
 */
export function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(data)
    .digest("base64url");
  return `${data}.${signature}`;
}

/**
 * Verifies a token's signature and returns the decoded payload (or null if invalid)
 */
export function verifyToken(token) {
  if (!token || !token.includes(".")) return null;

  const [data, signature] = token.split(".");
  const expectedSig = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(data)
    .digest("base64url");

  // timingSafeEqual prevents timing-attack side channels
  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    return JSON.parse(Buffer.from(data, "base64url").toString("utf-8"));
  } catch {
    return null;
  }
}

/**
 * Reads and verifies the current user's session from the HttpOnly cookie.
 * Works inside Server Components and API Route Handlers.
 */
export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifyToken(token);
}
