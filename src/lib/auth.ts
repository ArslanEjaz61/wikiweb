import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "./db";

export const SESSION_COOKIE = "pe_admin_session";
const SESSION_DAYS = 7;

export type Admin = { id: string; email: string; name: string };

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Creates a DB-backed session and sets an httpOnly cookie. Only the token's hash is stored. */
export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const sql = getDb();
  await sql`insert into admin_sessions (token_hash, user_id, expires_at) values (${hashToken(token)}, ${userId}, ${expires})`;
  await sql`delete from admin_sessions where expires_at < now()`;

  // Secure in production, except when a reverse proxy reports the request came over plain HTTP
  // (e.g. a fresh server before its TLS certificate is issued) — browsers drop Secure cookies there.
  const forwardedProto = (await headers()).get("x-forwarded-proto")?.split(",")[0]?.trim();
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && forwardedProto !== "http",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await getDb()`delete from admin_sessions where token_hash = ${hashToken(token)}`;
  jar.delete(SESSION_COOKIE);
}

/** Signs the user out everywhere except the current browser (used after a password change). */
export async function revokeOtherSessions(userId: string) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  await getDb()`delete from admin_sessions where user_id = ${userId} and token_hash <> ${hashToken(token)}`;
}

/** Returns the signed-in admin, or null. Deduplicated per request. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const rows = await getDb()<Admin[]>`
    select u.id, u.email, u.name
    from admin_sessions s join admin_users u on u.id = s.user_id
    where s.token_hash = ${hashToken(token)} and s.expires_at > now()
  `;
  return rows[0] ?? null;
});

/** Use at the top of every admin page, Server Action and Route Handler. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
