"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { createSession, destroySession, requireAdmin, revokeOtherSessions } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { DUMMY_HASH, hashPassword, verifyPassword } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";
import { removeStoredFiles } from "@/lib/uploads";
import { deletePortfolioFile, savePortfolioFile } from "@/lib/storage";
import { PORTFOLIO_TAG, SETTINGS_TAG } from "@/lib/content";
import { isUuid } from "@/lib/admin-data";
import { PORTFOLIO_CATEGORIES, QUOTE_STATUSES } from "@/lib/admin-constants";

export type FormState = { ok?: boolean; error?: string; message?: string; fieldErrors?: Record<string, string> };

function fieldErrorsOf(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of err.issues) out[String(issue.path[0] ?? "form")] ??= issue.message;
  return out;
}

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

// ───────────── Auth ─────────────
const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
  password: z.string().min(1, "Enter your password").max(200),
});

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Please check the highlighted fields.", fieldErrors: fieldErrorsOf(parsed.error) };

  const ip = await clientIp();
  if (!rateLimit(`login:${ip}`, 10, 15 * 60 * 1000) || !rateLimit(`login:${parsed.data.email}`, 10, 15 * 60 * 1000)) {
    return { error: "Too many sign-in attempts. Please wait 15 minutes and try again." };
  }

  const sql = getDb();
  const rows = await sql<{ id: string; password_hash: string }[]>`
    select id, password_hash from admin_users where email = ${parsed.data.email}
  `;
  const user = rows[0];
  // Always run a hash comparison so response time doesn't reveal whether the email exists.
  const valid = await verifyPassword(parsed.data.password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !valid) return { error: "Incorrect email or password." };

  await createSession(user.id);
  await sql`update admin_users set last_login_at = now() where id = ${user.id}`;

  const next = String(formData.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

// ───────────── Quote requests ─────────────
const quoteUpdateSchema = z.object({
  status: z.enum(QUOTE_STATUSES),
  quoted_amount: z
    .string()
    .trim()
    .transform((v) => v.replace(/[$,\s]/g, ""))
    .refine((v) => v === "" || (/^\d{1,9}(\.\d{1,2})?$/.test(v)), "Enter an amount like 450 or 1250.50"),
  admin_notes: z.string().max(5000, "Notes are too long"),
});

export async function updateQuoteAction(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  if (!isUuid(id)) return { error: "Request not found." };
  const parsed = quoteUpdateSchema.safeParse({
    status: formData.get("status"),
    quoted_amount: formData.get("quoted_amount") ?? "",
    admin_notes: formData.get("admin_notes") ?? "",
  });
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsOf(parsed.error) };

  const { status, quoted_amount, admin_notes } = parsed.data;
  await getDb()`
    update quote_requests
    set status = ${status}, quoted_amount = ${quoted_amount === "" ? null : quoted_amount},
        admin_notes = ${admin_notes}, updated_at = now()
    where id = ${id}
  `;
  refresh();
  return { ok: true, message: "Changes saved." };
}

export async function setQuoteStatusAction(id: string, status: string) {
  await requireAdmin();
  if (!isUuid(id) || !QUOTE_STATUSES.includes(status as (typeof QUOTE_STATUSES)[number])) return;
  await getDb()`update quote_requests set status = ${status}, updated_at = now() where id = ${id}`;
  refresh();
}

export async function deleteQuoteAction(id: string) {
  await requireAdmin();
  if (!isUuid(id)) return;
  await getDb()`delete from quote_requests where id = ${id}`;
  await removeStoredFiles(id);
  redirect("/admin/quotes");
}

// ───────────── Portfolio ─────────────
const portfolioSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(140),
  project: z.string().trim().min(2, "Project name is required").max(140),
  category: z.enum(PORTFOLIO_CATEGORIES),
  trade_scope: z.string().trim().min(2, "Trade scope is required").max(160),
  pdf_deliverable: z.string().trim().min(2, "Describe the PDF deliverable").max(160),
  xlsx_deliverable: z.string().trim().min(2, "Describe the Excel deliverable").max(160),
  sort_order: z.coerce.number().int().min(0).max(9999),
  published: z.boolean(),
});

const fileFrom = (fd: FormData, key: string) => {
  const f = fd.get(key);
  return f instanceof File && f.size > 0 ? f : null;
};

export async function savePortfolioAction(id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  if (id !== null && !isUuid(id)) return { error: "Project not found." };

  const parsed = portfolioSchema.safeParse({
    title: formData.get("title"),
    project: formData.get("project"),
    category: formData.get("category"),
    trade_scope: formData.get("trade_scope"),
    pdf_deliverable: formData.get("pdf_deliverable"),
    xlsx_deliverable: formData.get("xlsx_deliverable"),
    sort_order: formData.get("sort_order") || 0,
    published: formData.get("published") === "on",
  });
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsOf(parsed.error) };

  const sql = getDb();
  const existing = id
    ? (await sql<{ pdf_file: string | null; xlsx_file: string | null }[]>`
        select pdf_file, xlsx_file from portfolio_projects where id = ${id}
      `)[0]
    : null;
  if (id && !existing) return { error: "Project not found." };

  const pdf = fileFrom(formData, "pdf");
  const xlsx = fileFrom(formData, "xlsx");
  const removePdf = formData.get("remove_pdf") === "on";
  const removeXlsx = formData.get("remove_xlsx") === "on";

  const willHavePdf = pdf || (existing?.pdf_file && !removePdf);
  const willHaveXlsx = xlsx || (existing?.xlsx_file && !removeXlsx);
  if (!willHavePdf && !willHaveXlsx) {
    return { error: "Upload at least one file (PDF markup or Excel estimate).", fieldErrors: { pdf: "Required" } };
  }

  // Save new files first; if anything fails, clean up what we wrote.
  const written: string[] = [];
  const fileErrors: Record<string, string> = {};
  let pdfSaved: { name: string; original: string; size: number } | null = null;
  let xlsxSaved: { name: string; original: string; size: number } | null = null;

  if (pdf) {
    const r = await savePortfolioFile(pdf, "pdf");
    if (r.ok) {
      written.push(r.storedName);
      pdfSaved = { name: r.storedName, original: pdf.name.slice(0, 255), size: pdf.size };
    } else fileErrors.pdf = r.error;
  }
  if (xlsx) {
    const r = await savePortfolioFile(xlsx, "xlsx");
    if (r.ok) {
      written.push(r.storedName);
      xlsxSaved = { name: r.storedName, original: xlsx.name.slice(0, 255), size: xlsx.size };
    } else fileErrors.xlsx = r.error;
  }
  if (Object.keys(fileErrors).length) {
    await Promise.all(written.map(deletePortfolioFile));
    return { error: Object.values(fileErrors)[0], fieldErrors: fileErrors };
  }

  const d = parsed.data;
  try {
    if (!id) {
      await sql`
        insert into portfolio_projects
          (title, project, category, trade_scope, pdf_deliverable, xlsx_deliverable,
           pdf_file, pdf_original, pdf_size, xlsx_file, xlsx_original, xlsx_size, published, sort_order)
        values
          (${d.title}, ${d.project}, ${d.category}, ${d.trade_scope}, ${d.pdf_deliverable}, ${d.xlsx_deliverable},
           ${pdfSaved?.name ?? null}, ${pdfSaved?.original ?? null}, ${pdfSaved?.size ?? null},
           ${xlsxSaved?.name ?? null}, ${xlsxSaved?.original ?? null}, ${xlsxSaved?.size ?? null},
           ${d.published}, ${d.sort_order})
      `;
    } else {
      const pdfCols = pdfSaved
        ? sql`pdf_file = ${pdfSaved.name}, pdf_original = ${pdfSaved.original}, pdf_size = ${pdfSaved.size},`
        : removePdf
          ? sql`pdf_file = null, pdf_original = null, pdf_size = null,`
          : sql``;
      const xlsxCols = xlsxSaved
        ? sql`xlsx_file = ${xlsxSaved.name}, xlsx_original = ${xlsxSaved.original}, xlsx_size = ${xlsxSaved.size},`
        : removeXlsx
          ? sql`xlsx_file = null, xlsx_original = null, xlsx_size = null,`
          : sql``;
      await sql`
        update portfolio_projects set
          ${pdfCols} ${xlsxCols}
          title = ${d.title}, project = ${d.project}, category = ${d.category}, trade_scope = ${d.trade_scope},
          pdf_deliverable = ${d.pdf_deliverable}, xlsx_deliverable = ${d.xlsx_deliverable},
          published = ${d.published}, sort_order = ${d.sort_order}, updated_at = now()
        where id = ${id}
      `;
      // Old files are replaced or removed only after the DB update succeeds.
      if (pdfSaved || removePdf) await deletePortfolioFile(existing?.pdf_file);
      if (xlsxSaved || removeXlsx) await deletePortfolioFile(existing?.xlsx_file);
    }
  } catch (err) {
    await Promise.all(written.map(deletePortfolioFile));
    console.error("[admin] portfolio save failed", err instanceof Error ? err.message : err);
    return { error: "Could not save the project. Please try again." };
  }

  updateTag(PORTFOLIO_TAG);
  redirect("/admin/portfolio?saved=1");
}

export async function togglePortfolioPublishedAction(id: string, published: boolean) {
  await requireAdmin();
  if (!isUuid(id)) return;
  await getDb()`update portfolio_projects set published = ${published}, updated_at = now() where id = ${id}`;
  updateTag(PORTFOLIO_TAG);
}

export async function deletePortfolioAction(id: string) {
  await requireAdmin();
  if (!isUuid(id)) return;
  const rows = await getDb()<{ pdf_file: string | null; xlsx_file: string | null }[]>`
    delete from portfolio_projects where id = ${id} returning pdf_file, xlsx_file
  `;
  if (rows[0]) {
    await deletePortfolioFile(rows[0].pdf_file);
    await deletePortfolioFile(rows[0].xlsx_file);
  }
  updateTag(PORTFOLIO_TAG);
}

// ───────────── Site settings ─────────────
const statSchema = z.object({
  value: z.string().trim().min(1, "Required").max(20, "Max 20 characters"),
  label: z.string().trim().min(1, "Required").max(40, "Max 40 characters"),
});

export async function saveStatsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const stats = [0, 1, 2, 3].map((i) => ({ value: formData.get(`value_${i}`), label: formData.get(`label_${i}`) }));
  const parsed = z.array(statSchema).length(4).safeParse(stats);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[`${String(issue.path[1])}_${String(issue.path[0])}`] ??= issue.message;
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }
  await getDb()`
    insert into site_settings (key, value, updated_at) values ('stats', ${getDb().json(parsed.data)}, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()
  `;
  updateTag(SETTINGS_TAG);
  return { ok: true, message: "Statistics updated on the website." };
}

// ───────────── Account ─────────────
const passwordRule = z
  .string()
  .min(10, "Use at least 10 characters")
  .max(200)
  .refine((v) => /[a-zA-Z]/.test(v) && /\d/.test(v), "Use letters and numbers");

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const parsed = z
    .object({ current: z.string().min(1, "Enter your current password"), next: passwordRule, confirm: z.string() })
    .refine((d) => d.next === d.confirm, { path: ["confirm"], message: "Passwords don't match" })
    .safeParse({ current: formData.get("current"), next: formData.get("next"), confirm: formData.get("confirm") });
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsOf(parsed.error) };

  const sql = getDb();
  const rows = await sql<{ password_hash: string }[]>`select password_hash from admin_users where id = ${admin.id}`;
  if (!rows[0] || !(await verifyPassword(parsed.data.current, rows[0].password_hash))) {
    return { error: "Current password is incorrect.", fieldErrors: { current: "Incorrect password" } };
  }
  await sql`update admin_users set password_hash = ${await hashPassword(parsed.data.next)} where id = ${admin.id}`;
  await revokeOtherSessions(admin.id);
  return { ok: true, message: "Password changed. Other devices have been signed out." };
}

export async function createAdminAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = z
    .object({
      name: z.string().trim().min(2, "Name is required").max(100),
      email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
      password: passwordRule,
    })
    .safeParse({ name: formData.get("name"), email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsOf(parsed.error) };

  const sql = getDb();
  const exists = await sql`select 1 from admin_users where email = ${parsed.data.email}`;
  if (exists.length) return { error: "An admin with this email already exists.", fieldErrors: { email: "Already exists" } };

  await sql`
    insert into admin_users (email, name, password_hash)
    values (${parsed.data.email}, ${parsed.data.name}, ${await hashPassword(parsed.data.password)})
  `;
  return { ok: true, message: `Admin account created for ${parsed.data.email}.` };
}
