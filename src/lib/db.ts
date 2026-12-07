import "server-only";
import postgres from "postgres";

declare global {
  var __pgClient: ReturnType<typeof postgres> | undefined;
}

/** Lazily-created, process-wide Postgres pool (reused across hot reloads in dev). */
export function getDb() {
  if (globalThis.__pgClient) return globalThis.__pgClient;

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not configured");

  const client = postgres(url, {
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  globalThis.__pgClient = client;
  return client;
}
