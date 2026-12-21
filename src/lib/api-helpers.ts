import { NextResponse } from "next/server";
import { rejectCrossSite } from "@/lib/csrf";
import { userIdFromRequest } from "@/lib/session";
import { sanitizeStateForClient } from "@/lib/store";
import { findUserById, type UserRecord } from "@/lib/users";
import type { CommandOSState } from "@/types/command-os";

export function okJson<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function errorJson(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function okStateJson<T extends { state: CommandOSState }>(data: T, status = 200) {
  return okJson({ ...data, state: sanitizeStateForClient(data.state) }, status);
}

export async function readJsonBody<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function requireStoreUser(
  request: Request,
  write: boolean,
): Promise<{ user: UserRecord } | { response: NextResponse }> {
  if (write) {
    const blocked = rejectCrossSite(request);
    if (blocked) return { response: blocked };
  }
  const userId = await userIdFromRequest(request);
  if (!userId) return { response: errorJson("Unauthorized", 401) };
  const user = await findUserById(userId);
  if (!user) return { response: errorJson("Unauthorized", 401) };
  return { user };
}
