import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";

export interface UserRecord {
  id: string;
  email: string;
}

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  const rows = await sql<UserRow>(
    "select id, email, password_hash from users where id = $1",
    [id],
  );
  const row = rows[0];
  return row ? { id: row.id, email: row.email } : null;
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const rows = await sql<UserRow>(
    "select id, email, password_hash from users where email = $1",
    [email],
  );
  return rows[0] ?? null;
}

export async function createUser(email: string, password: string): Promise<UserRecord> {
  const id = randomUUID();
  const passwordHash = await hashPassword(password);
  await sql(
    "insert into users (id, email, password_hash) values ($1, $2, $3)",
    [id, email, passwordHash],
  );
  return { id, email };
}

export async function authenticateUser(email: string, password: string): Promise<UserRecord | null> {
  const row = await findUserByEmail(email);
  const dummy = "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
  const ok = await verifyPassword(password, row?.password_hash ?? dummy);
  if (!row || !ok) return null;
  return { id: row.id, email: row.email };
}

export function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: string }).code === "23505";
}
