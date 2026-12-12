import "server-only";
import { requireAdmin } from "./auth";
import { getDb } from "./db";
import { QUOTE_STATUSES, type QuoteStatus } from "./admin-constants";

export type QuoteListItem = {
  id: string;
  created_at: Date;
  name: string;
  email: string;
  company: string;
  trade: string;
  plan: string;
  deadline: string | null;
  status: QuoteStatus;
  quoted_amount: string | null;
  file_count: number;
};

export type QuoteDetail = QuoteListItem & {
  phone: string;
  project_type: string;
  zip: string;
  message: string;
  admin_notes: string;
  ip: string;
  updated_at: Date;
  files: { id: string; original_name: string; size_bytes: string; created_at: Date }[];
};

export type PortfolioProject = {
  id: string;
  title: string;
  project: string;
  category: string;
  trade_scope: string;
  pdf_deliverable: string;
  xlsx_deliverable: string;
  pdf_file: string | null;
  pdf_original: string | null;
  pdf_size: string | null;
  xlsx_file: string | null;
  xlsx_original: string | null;
  xlsx_size: string | null;
  published: boolean;
  sort_order: number;
  updated_at: Date;
};

export const PAGE_SIZE = 20;

// ───────────── Dashboard ─────────────
export async function getDashboard() {
  await requireAdmin();
  const sql = getDb();
  const [counts, totals, recent, portfolio] = await Promise.all([
    sql<{ status: QuoteStatus; count: number }[]>`
      select status, count(*)::int as count from quote_requests group by status
    `,
    sql<{ this_month: number; last_7: number; urgent_open: number; quoted_value: string | null; won_value: string | null }[]>`
      select
        count(*) filter (where created_at >= date_trunc('month', now()))::int as this_month,
        count(*) filter (where created_at >= now() - interval '7 days')::int as last_7,
        count(*) filter (where status in ('new', 'reviewing') and (plan = 'urgent' or (deadline is not null and deadline <= current_date + 2)))::int as urgent_open,
        sum(quoted_amount) filter (where status in ('quoted', 'won')) as quoted_value,
        sum(quoted_amount) filter (where status = 'won') as won_value
      from quote_requests
    `,
    sql<QuoteListItem[]>`
      select q.id, q.created_at, q.name, q.email, q.company, q.trade, q.plan, q.deadline::text as deadline,
             q.status, q.quoted_amount::text as quoted_amount,
             (select count(*)::int from quote_files f where f.quote_id = q.id) as file_count
      from quote_requests q
      order by q.created_at desc
      limit 6
    `,
    sql<{ total: number; published: number }[]>`
      select count(*)::int as total, count(*) filter (where published)::int as published from portfolio_projects
    `,
  ]);

  const byStatus = Object.fromEntries(QUOTE_STATUSES.map((s) => [s, 0])) as Record<QuoteStatus, number>;
  for (const row of counts) if (row.status in byStatus) byStatus[row.status] = row.count;
  const decided = byStatus.won + byStatus.lost;

  return {
    byStatus,
    total: Object.values(byStatus).reduce((a, b) => a + b, 0),
    thisMonth: totals[0].this_month,
    last7: totals[0].last_7,
    urgentOpen: totals[0].urgent_open,
    quotedValue: Number(totals[0].quoted_value ?? 0),
    wonValue: Number(totals[0].won_value ?? 0),
    winRate: decided ? Math.round((byStatus.won / decided) * 100) : null,
    recent,
    portfolio: portfolio[0],
  };
}

// ───────────── Quote requests ─────────────
export async function listQuotes(opts: { status?: string; q?: string; page?: number }) {
  await requireAdmin();
  const sql = getDb();
  const status = QUOTE_STATUSES.includes(opts.status as QuoteStatus) ? (opts.status as QuoteStatus) : null;
  const search = opts.q?.trim().slice(0, 100) || null;
  const like = search ? `%${search.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
  const page = Math.max(1, Math.min(opts.page ?? 1, 10_000));

  const where = sql`
    where (${status}::text is null or q.status = ${status})
      and (${like}::text is null or q.name ilike ${like} or q.email ilike ${like} or q.company ilike ${like} or q.trade ilike ${like})
  `;

  const [rows, total, counts] = await Promise.all([
    sql<QuoteListItem[]>`
      select q.id, q.created_at, q.name, q.email, q.company, q.trade, q.plan, q.deadline::text as deadline,
             q.status, q.quoted_amount::text as quoted_amount,
             (select count(*)::int from quote_files f where f.quote_id = q.id) as file_count
      from quote_requests q
      ${where}
      order by q.created_at desc
      limit ${PAGE_SIZE} offset ${(page - 1) * PAGE_SIZE}
    `,
    sql<{ n: number }[]>`select count(*)::int as n from quote_requests q ${where}`,
    sql<{ status: QuoteStatus; count: number }[]>`select status, count(*)::int as count from quote_requests group by status`,
  ]);

  const byStatus = Object.fromEntries(QUOTE_STATUSES.map((s) => [s, 0])) as Record<QuoteStatus, number>;
  for (const c of counts) if (c.status in byStatus) byStatus[c.status] = c.count;

  return {
    rows,
    total: total[0].n,
    page,
    pages: Math.max(1, Math.ceil(total[0].n / PAGE_SIZE)),
    status,
    search,
    byStatus,
    all: Object.values(byStatus).reduce((a, b) => a + b, 0),
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: string) => UUID.test(s);

export async function getQuote(id: string): Promise<QuoteDetail | null> {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const sql = getDb();
  const rows = await sql<Omit<QuoteDetail, "files" | "file_count">[]>`
    select id, created_at, updated_at, name, email, phone, company, project_type, trade, plan, zip,
           deadline::text as deadline, message, admin_notes, ip, status, quoted_amount::text as quoted_amount
    from quote_requests where id = ${id}
  `;
  if (!rows[0]) return null;
  const files = await sql<QuoteDetail["files"]>`
    select id::text, original_name, size_bytes::text, created_at from quote_files where quote_id = ${id} order by id
  `;
  return { ...rows[0], files, file_count: files.length };
}

export async function getNewQuoteCount() {
  await requireAdmin();
  const rows = await getDb()<{ n: number }[]>`select count(*)::int as n from quote_requests where status = 'new'`;
  return rows[0].n;
}

// ───────────── Portfolio ─────────────
export async function listPortfolio() {
  await requireAdmin();
  return getDb()<PortfolioProject[]>`
    select id, title, project, category, trade_scope, pdf_deliverable, xlsx_deliverable,
           pdf_file, pdf_original, pdf_size::text, xlsx_file, xlsx_original, xlsx_size::text,
           published, sort_order, updated_at
    from portfolio_projects
    order by sort_order asc, created_at desc
  `;
}

export async function getPortfolioProject(id: string): Promise<PortfolioProject | null> {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const rows = await getDb()<PortfolioProject[]>`
    select id, title, project, category, trade_scope, pdf_deliverable, xlsx_deliverable,
           pdf_file, pdf_original, pdf_size::text, xlsx_file, xlsx_original, xlsx_size::text,
           published, sort_order, updated_at
    from portfolio_projects where id = ${id}
  `;
  return rows[0] ?? null;
}

// ───────────── Admin users ─────────────
export async function listAdmins() {
  await requireAdmin();
  return getDb()<{ id: string; email: string; name: string; created_at: Date; last_login_at: Date | null }[]>`
    select id, email, name, created_at, last_login_at from admin_users order by created_at
  `;
}
