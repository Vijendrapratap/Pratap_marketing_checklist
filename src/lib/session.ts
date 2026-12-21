import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";

export const SESSION_COOKIE = "growth_os_session";
const SESSION_TTL_SEC = 60 * 60 * 24 * 14;
const SESSION_SECRET_NAME = "session_secret";

const secretCache = globalThis as typeof globalThis & {
  growthOsSessionSecret?: string;
  growthOsSessionSecretPromise?: Promise<string>;
};

async function loadOrCreatePersistedSecret(): Promise<string> {
  const existing = await sql<{ value: string }>(
    "select value from app_secrets where name = $1",
    [SESSION_SECRET_NAME],
  );
  if (existing[0]?.value) return existing[0].value;

  const generated = randomBytes(32).toString("hex");
  await sql(
    `insert into app_secrets (name, value)
     values ($1, $2)
     on conflict (name) do nothing`,
    [SESSION_SECRET_NAME, generated],
  );
  const stored = await sql<{ value: string }>(
    "select value from app_secrets where name = $1",
    [SESSION_SECRET_NAME],
  );
  const value = stored[0]?.value;
  if (!value) {
    throw new Error("Could not persist session secret");
  }
  return value;
}

export async function ensureSessionSecret(): Promise<string> {
  const fromEnv = process.env.SESSION_SECRET?.trim() ?? "";
  if (fromEnv) return fromEnv;
  if (secretCache.growthOsSessionSecret) return secretCache.growthOsSessionSecret;
  secretCache.growthOsSessionSecretPromise ??= loadOrCreatePersistedSecret()
    .then((value) => {
      secretCache.growthOsSessionSecret = value;
      return value;
    })
    .catch((error: unknown) => {
      secretCache.growthOsSessionSecretPromise = undefined;
      throw error;
    });
  return secretCache.growthOsSessionSecretPromise;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export async function createSessionToken(userId: string, now = Date.now()): Promise<string> {
  const exp = Math.floor(now / 1000) + SESSION_TTL_SEC;
  const payload = `${userId}.${exp}`;
  return `${payload}.${sign(payload, await ensureSessionSecret())}`;
}

export async function readSessionToken(token: string | undefined, now = Date.now()): Promise<string | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, expRaw, signature] = parts;
  if (!userId || !/^\d+$/.test(expRaw) || !signature) return null;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp * 1000 <= now) return null;
  const payload = `${userId}.${expRaw}`;
  const expected = sign(payload, await ensureSessionSecret());
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return userId;
}

export function requestIsHttps(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim().toLowerCase() === "https";
  }
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function sessionCookieOptions(request: Request, maxAge = SESSION_TTL_SEC) {
  return {
    httpOnly: true,
    secure: requestIsHttps(request),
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

export async function userIdFromRequest(request: Request): Promise<string | null> {
  return readSessionToken(readCookieValue(request.headers.get("cookie"), SESSION_COOKIE));
}

export async function userIdFromCookies(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return readSessionToken(token);
}
