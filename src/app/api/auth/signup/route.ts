import { NextResponse } from "next/server";
import { errorJson, readJsonBody } from "@/lib/api-helpers";
import { rejectCrossSite } from "@/lib/csrf";
import { normalizeEmail, validatePassword } from "@/lib/password";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { readStore } from "@/lib/store";
import { createUser, findUserByEmail, isUniqueViolation } from "@/lib/users";

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;

  const body = await readJsonBody<{ email?: unknown; password?: unknown }>(request);
  const email = normalizeEmail(body?.email);
  const password = validatePassword(body?.password);
  if (!email || !password) {
    return errorJson("Enter a valid email and a password of at least 8 characters");
  }

  if (await findUserByEmail(email)) {
    return errorJson("An account with that email already exists", 409);
  }

  try {
    const user = await createUser(email, password);
    await readStore(user.id);
    const response = NextResponse.json({ ok: true, email: user.email });
    response.cookies.set(SESSION_COOKIE, await createSessionToken(user.id), sessionCookieOptions(request));
    return response;
  } catch (error) {
    if (isUniqueViolation(error)) {
      return errorJson("An account with that email already exists", 409);
    }
    throw error;
  }
}
