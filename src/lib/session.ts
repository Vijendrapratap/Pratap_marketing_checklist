import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "growth_os_session";
const SESSION_TTL_SEC = 60 * 60 * 24 * 14;

const secretCache = globalThis as typeof globalThis & { growthOsSessionSecret?: string };

export function ensureSessionSecret(): string {
  const fromEnv = process.env.SESSION_SECRET?.trim() ?? "";
  if (fromEnv) return fromEnv;
  const building =
    process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
  if (process.env.NODE_ENV === "production" && !building) {
    throw new Error("SESSION_SECRET is not set");
  }
  secretCache.growthOsSessionSecret ??= randomBytes(32).toString("hex");
  return secretCache.growthOsSessionSecret;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSessionToken(userId: string, now = Date.now()): string {
  const exp = Math.floor(now / 1000) + SESSION_TTL_SEC;
  const payload = `${userId}.${exp}`;
  return `${payload}.${sign(payload, ensureSessionSecret())}`;
}

export function readSessionToken(token: string | undefined, now = Date.now()): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, expRaw, signature] = parts;
  if (!userId || !/^\d+$/.test(expRaw) || !signature) return null;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp * 1000 <= now) return null;
  const payload = `${userId}.${expRaw}`;
  const expected = sign(payload, ensureSessionSecret());
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return userId;
}

export function sessionCookieOptions(maxAge = SESSION_TTL_SEC) {
  return {
    httpOnly: true,
    secure: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export function readCookieValue(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    if (!trimmed.startsWith(`${name}=`)) continue;
    return decodeURIComponent(trimmed.slice(name.length + 1));
  }
  return undefined;
}

export function userIdFromRequest(request: Request): string | null {
  return readSessionToken(readCookieValue(request.headers.get("cookie"), SESSION_COOKIE));
}

export async function userIdFromCookies(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return readSessionToken(token);
}
