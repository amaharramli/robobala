import "server-only";
import { createHmac, timingSafeEqual } from "crypto";

const SESSION_HOURS = 12;

function secret(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  return pw ? `${pw}::robobala-admin-session` : null;
}

function sign(payload: string, key: string): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function checkPassword(candidate: unknown): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  return typeof candidate === "string" && Boolean(pw) && safeEqual(candidate, pw!);
}

/** Short-lived signed token. The password itself never goes back to the browser. */
export function issueToken(): string | null {
  const key = secret();
  if (!key) return null;
  const exp = String(Date.now() + SESSION_HOURS * 3600 * 1000);
  return `${exp}.${sign(exp, key)}`;
}

export function verifyToken(header: string | null): boolean {
  const key = secret();
  if (!key || !header?.startsWith("Bearer ")) return false;
  const [exp, sig] = header.slice(7).split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, sign(exp, key));
}
