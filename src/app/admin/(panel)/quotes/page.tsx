import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Inbox, Paperclip, Search, Zap } from "lucide-react";
import { listQuotes } from "@/lib/admin-data";
import { PLAN_LABELS, QUOTE_STATUSES, STATUS_META } from "@/lib/admin-constants";
import { Card, EmptyState, PageHeader, PageSkeleton, StatusBadge, formatDate, formatMoney } from "@/components/admin/ui";

export const metadata = { title: "Quote Requests" };

type SP = Promise<{ status?: string; q?: string; page?: string }>;

function qs(params: Record<string, string | number | null | undefined>) {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== null && v !== undefined && v !== "" && v !== 1) s.set(k, String(v));
  const str = s.toString();
  return str ? `?${str}` : "";
}

function daysUntil(date: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(`${date}T00:00:00`).getTime() - today.getTime()) / 86_400_000);
}

async function QuotesList({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const data = await listQuotes({ status: sp.status, q: sp.q, page: Number(sp.page) || 1 });
  const tabs = [{ key: null, label: "All", count: data.all }, ...QUOTE_STATUSES.map((s) => ({ key: s, label: STATUS_META[s].label, count: data.byStatus[s] }))];

  return (
    <>
      <PageHeader title="Quote Requests" description="Every plan upload and quote request submitted from the website." />

      <Card>
        <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Filter by status" className="-mx-1 flex gap-1 overflow-x-auto pb-1 lg:pb-0">
            {tabs.map((t) => {
              const active = (data.status ?? null) === t.key;
              return (
                <Link
                  key={t.label}
                  href={`/admin/quotes${qs({ status: t.key, q: data.search })}`}
                  aria-current={active ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                    active ? "bg-navy-900 text-white" : "text-muted hover:bg-slate-100 hover:text-navy-900"
                  }`}
                >
                  {t.label}
                  <span className={`rounded-full px-1.5 text-xs ${active ? "bg-white/20" : "bg-slate-100 text-slate-600"}`}>{t.count}</span>
                </Link>
              );
            })}
          </nav>
          <form className="relative w-full lg:w-72" role="search">
            {data.status && <input type="hidden" name="status" value={data.status} />}
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input
              type="search"
              name="q"
              defaultValue={data.search ?? ""}
              placeholder="Search name, email, company, trade"
              aria-label="Search requests"
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
            />
          </form>
        </div>

        {data.rows.length === 0 ? (
          <EmptyState
            icon={<Inbox className="h-6 w-6" />}
            title={data.search || data.status ? "No matching requests" : "No requests yet"}
            body={data.search || data.status ? "Try a different filter or search term." : "New quote requests from the website will show up here."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[56rem] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/60 text-xs font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th scope="col" className="px-6 py-3">Client</th>
                  <th scope="col" className="px-4 py-3">Trade</th>
                  <th scope="col" className="px-4 py-3">Plan</th>
                  <th scope="col" className="px-4 py-3">Bid deadline</th>
                  <th scope="col" className="px-4 py-3">Quoted</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-6 py-3 text-right">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.rows.map((q) => {
                  const days = q.deadline ? daysUntil(q.deadline) : null;
                  const open = q.status === "new" || q.status === "reviewing";
                  const dueSoon = open && days !== null && days <= 2;
                  return (
                    <tr key={q.id} className={`group hover:bg-slate-50 ${q.status === "new" ? "bg-sky-50/30" : ""}`}>
                      <td className="px-6 py-4">
                        <Link href={`/admin/quotes/${q.id}`} className="block hover:underline">
                          <span className={`block text-navy-900 ${q.status === "new" ? "font-bold" : "font-semibold"}`}>{q.name}</span>
                          <span className="block text-xs text-muted">{q.company || q.email}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-4 text-ink">
                        <span className="flex items-center gap-1.5">
                          {q.trade}
                          {q.file_count > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-xs text-muted" title={`${q.file_count} file(s)`}>
                              <Paperclip className="h-3.5 w-3.5" aria-hidden />
                              {q.file_count}
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        {q.plan === "urgent" ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                            <Zap className="h-3 w-3" aria-hidden /> Urgent
                          </span>
                        ) : (
                          <span className="text-muted">{PLAN_LABELS[q.plan] ?? q.plan}</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        {q.deadline ? (
                          <span className={dueSoon ? "font-semibold text-red-600" : "text-ink"}>
                            {formatDate(q.deadline)}
                            {dueSoon && <span className="block text-xs">{days! < 0 ? "Overdue" : days === 0 ? "Today" : `In ${days}d`}</span>}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-ink">{formatMoney(q.quoted_amount)}</td>
                      <td className="px-4 py-4">
                        <StatusBadge status={q.status} />
                      </td>
                      <td className="px-6 py-4 text-right text-xs text-muted">{formatDate(q.created_at, true)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {data.pages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 text-sm">
            <p className="text-muted">
              Page {data.page} of {data.pages} · {data.total} requests
            </p>
            <div className="flex gap-2">
              {data.page > 1 && (
                <Link
                  href={`/admin/quotes${qs({ status: data.status, q: data.search, page: data.page - 1 })}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-50"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden /> Previous
                </Link>
              )}
              {data.page < data.pages && (
                <Link
                  href={`/admin/quotes${qs({ status: data.status, q: data.search, page: data.page + 1 })}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-50"
                >
                  Next <ChevronRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
            </div>
          </div>
        )}
      </Card>
    </>
  );
}

export default function QuotesPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <QuotesList searchParams={searchParams} />
    </Suspense>
  );
}
