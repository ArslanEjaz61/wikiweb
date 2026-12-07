import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { quoteSchema, type QuoteResponse } from "@/lib/quote-schema";
import { rateLimit } from "@/lib/rate-limit";
import { InvalidUploadError, removeStoredFiles, storeFiles, validateFiles } from "@/lib/uploads";

const json = (body: QuoteResponse, status = 200) => NextResponse.json(body, { status });

function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

/** Reject cross-site form posts: the Origin header must match the host serving the site. */
function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ ok: false, error: "Invalid request origin." }, 403);

  const ip = clientIp(req);
  if (!rateLimit(`quote:${ip}`, 5, 10 * 60 * 1000)) {
    return json({ ok: false, error: "Too many requests. Please try again in a few minutes or call us." }, 429);
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json({ ok: false, error: "Could not read the form. Please try again." }, 400);
  }

  // Honeypot: real users never fill this hidden field.
  if (String(form.get("website") ?? "").length > 0) return json({ ok: true, id: "received" });

  const fields = Object.fromEntries(
    ["name", "email", "phone", "company", "projectType", "trade", "plan", "zip", "deadline", "message"].map((k) => [
      k,
      typeof form.get(k) === "string" ? (form.get(k) as string) : undefined,
    ]),
  );
  const parsed = quoteSchema.safeParse(fields);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return json({ ok: false, error: "Please fix the highlighted fields.", fieldErrors }, 400);
  }

  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const fileError = validateFiles(files);
  if (fileError) return json({ ok: false, error: fileError, fieldErrors: { files: fileError } }, 400);

  const id = randomUUID();
  const q = parsed.data;
  try {
    const stored = await storeFiles(id, files);
    try {
      const sql = getDb();
      await sql.begin(async (tx) => {
        await tx`
          insert into quote_requests
            (id, name, email, phone, company, project_type, trade, plan, zip, deadline, message, ip)
          values
            (${id}, ${q.name}, ${q.email}, ${q.phone}, ${q.company}, ${q.projectType}, ${q.trade},
             ${q.plan}, ${q.zip}, ${q.deadline || null}, ${q.message}, ${ip})
        `;
        for (const f of stored) {
          await tx`
            insert into quote_files (quote_id, original_name, stored_name, size_bytes)
            values (${id}, ${f.originalName}, ${f.storedName}, ${f.size})
          `;
        }
      });
    } catch (dbErr) {
      await removeStoredFiles(id);
      throw dbErr;
    }
    return json({ ok: true, id }, 201);
  } catch (err) {
    if (err instanceof InvalidUploadError) {
      return json({ ok: false, error: err.message, fieldErrors: { files: err.message } }, 400);
    }
    console.error("[quote] failed to save request", { id, error: err instanceof Error ? err.message : err });
    return json(
      { ok: false, error: "We couldn't submit your request right now. Please email or call us directly." },
      500,
    );
  }
}
