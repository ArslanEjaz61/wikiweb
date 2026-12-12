// Creates (or resets the password of) an admin user.
// Usage: npm run admin:create -- <email> "<Full Name>"
// The password is read from the ADMIN_PASSWORD env var, or prompted for (hidden) in a terminal.
import { randomBytes, scryptSync } from "node:crypto";
import { stdin, stdout } from "node:process";
import postgres from "postgres";

try {
  process.loadEnvFile(".env.local");
} catch {
  // rely on real environment
}

const [email, ...nameParts] = process.argv.slice(2);
const name = nameParts.join(" ").trim() || "Admin";

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Usage: npm run admin:create -- <email> "<Full Name>"');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set (add it to .env.local).");
  process.exit(1);
}

function promptHidden(question) {
  return new Promise((resolve) => {
    stdout.write(question);
    let value = "";
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    const onData = (ch) => {
      if (ch === "\r" || ch === "\n" || ch === "\u0004") {
        stdin.setRawMode?.(false);
        stdin.pause();
        stdin.off("data", onData);
        stdout.write("\n");
        resolve(value);
      } else if (ch === "\u0003") {
        process.exit(1);
      } else if (ch === "\u007f" || ch === "\b") {
        value = value.slice(0, -1);
      } else {
        value += ch;
      }
    };
    stdin.on("data", onData);
  });
}

const password = process.env.ADMIN_PASSWORD ?? (await promptHidden("Password (min 10 chars, letters + numbers): "));
if (password.length < 10 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
  console.error("Password must be at least 10 characters and contain letters and numbers.");
  process.exit(1);
}

// Must match src/lib/password.ts
const N = 16384, R = 8, P = 1;
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64, { N, r: R, p: P });
const passwordHash = `scrypt$${N}$${R}$${P}$${salt.toString("base64")}$${hash.toString("base64")}`;

const sql = postgres(process.env.DATABASE_URL, { max: 1, onnotice: () => {} });
try {
  const [row] = await sql`
    insert into admin_users (email, name, password_hash)
    values (${email.toLowerCase()}, ${name}, ${passwordHash})
    on conflict (email) do update set password_hash = excluded.password_hash, name = excluded.name
    returning (xmax = 0) as created
  `;
  // Sign out existing sessions when a password is reset.
  if (!row.created) await sql`delete from admin_sessions where user_id = (select id from admin_users where email = ${email.toLowerCase()})`;
  console.log(row.created ? `Admin created: ${email}` : `Password reset for: ${email}`);
} catch (err) {
  console.error("Failed:", err.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
