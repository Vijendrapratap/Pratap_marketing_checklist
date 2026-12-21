import { NextResponse } from "next/server";
import { errorJson, readJsonBody } from "@/lib/api-helpers";
import { rejectCrossSite } from "@/lib/csrf";
import { normalizeEmail, validatePassword } from "@/lib/password";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { authenticateUser } from "@/lib/users";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;

  const body = await readJsonBody<{ email?: unknown; password?: unknown }>(request);
  const email = normalizeEmail(body?.email);
  const password = validatePassword(body?.password);
  if (!email || !password) {
    return errorJson("Invalid email or password", 401);
  }

  const user = await authenticateUser(email, password);
  if (!user) return errorJson("Invalid email or password", 401);

  const response = NextResponse.json({ ok: true, email: user.email });
  response.cookies.set(SESSION_COOKIE, await createSessionToken(user.id), sessionCookieOptions(request));
  return response;
}
