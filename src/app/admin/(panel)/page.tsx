import { Suspense } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CalendarDays, DollarSign, FolderOpen, Inbox, Plus, Trophy } from "lucide-react";
import { getDashboard } from "@/lib/admin-data";
import { getAdmin } from "@/lib/auth";
import { PLAN_LABELS, QUOTE_STATUSES, STATUS_META } from "@/lib/admin-constants";
import { Card, CardHeader, EmptyState, PageSkeleton, StatusBadge, formatDate, formatMoney } from "@/components/admin/ui";
import { AdminLink } from "@/components/admin/buttons";

export const metadata = { title: "Dashboard" };

function Kpi({ icon: Icon, label, value, sub, tone }: { icon: typeof Inbox; label: string; value: string; sub: string; tone: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span className={`grid h-9 w-9 place-items-center rounded-lg ${tone}`}>
          <Icon className="h-4.5 w-4.5" aria-hidden />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-900">{value}</p>
      <p className="mt-1 text-xs text-muted">{sub}</p>
    </Card>
  );
}

async function Dashboard() {
  const [d, admin] = await Promise.all([getDashboard(), getAdmin()]);
  const firstName = admin?.name.split(" ")[0] ?? "there";
  const open = d.byStatus.new + d.byStatus.reviewing;

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">Welcome back, {firstName}</h1>
          <p className="mt-1.5 text-sm text-muted">Here&apos;s what&apos;s happening with your estimating desk.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <AdminLink href="/admin/portfolio/new" variant="secondary">
            <Plus className="h-4 w-4" aria-hidden /> Add portfolio project
          </AdminLink>
          <AdminLink href="/admin/quotes?status=new">
            <Inbox className="h-4 w-4" aria-hidden /> Review new requests
          </AdminLink>
        </div>
      </div>

      {d.urgentOpen > 0 && (
        <Link
          href="/admin/quotes?status=new"
          className="mb-6 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 hover:bg-amber-100"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" aria-hidden />
          <span>
            <strong>{d.urgentOpen}</strong> open request{d.urgentOpen === 1 ? " is" : "s are"} urgent (1-hour plan or bid due within 2 days).
          </span>
          <ArrowRight className="ml-auto h-4 w-4" aria-hidden />
        </Link>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={Inbox} label="Open requests" value={String(open)} sub={`${d.byStatus.new} new · ${d.byStatus.reviewing} reviewing`} tone="bg-sky-50 text-sky-600" />
        <Kpi icon={CalendarDays} label="This month" value={String(d.thisMonth)} sub={`${d.last7} in the last 7 days`} tone="bg-brand-50 text-brand-600" />
        <Kpi icon={DollarSign} label="Quoted pipeline" value={formatMoney(d.quotedValue)} sub={`${formatMoney(d.wonValue)} won`} tone="bg-violet-50 text-violet-600" />
        <Kpi
          icon={Trophy}
          label="Win rate"
          value={d.winRate === null ? "—" : `${d.winRate}%`}
          sub={`${d.byStatus.won} won · ${d.byStatus.lost} lost`}
          tone="bg-emerald-50 text-emerald-600"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3 [&>*]:min-w-0">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Recent quote requests"
            description="Latest submissions from the website"
            actions={
              <Link href="/admin/quotes" className="text-sm font-semibold text-brand-600 hover:text-navy-900">
                View all
              </Link>
            }
          />
          {d.recent.length === 0 ? (
            <EmptyState
              icon={<Inbox className="h-6 w-6" />}
              title="No requests yet"
              body="When a contractor uploads plans on the website, the request will appear here."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {d.recent.map((q) => (
                <li key={q.id}>
                  <Link href={`/admin/quotes/${q.id}`} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy-900 text-sm font-bold text-white" aria-hidden>
                      {q.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-navy-900">
                        {q.name}
                        {q.company && <span className="font-normal text-muted"> · {q.company}</span>}
                      </span>
                      <span className="block truncate text-xs text-muted">
                        {q.trade} · {PLAN_LABELS[q.plan] ?? q.plan} · {formatDate(q.created_at)}
                      </span>
                    </span>
                    <StatusBadge status={q.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Pipeline" description={`${d.total} requests in total`} />
            <div className="space-y-3 px-6 py-5">
              {QUOTE_STATUSES.map((s) => {
                const n = d.byStatus[s];
                const pct = d.total ? Math.round((n / d.total) * 100) : 0;
                return (
                  <Link key={s} href={`/admin/quotes?status=${s}`} className="block rounded-lg hover:bg-slate-50">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-navy-900">
                        <span className={`h-2 w-2 rounded-full ${STATUS_META[s].dot}`} aria-hidden />
                        {STATUS_META[s].label}
                      </span>
                      <span className="font-semibold text-navy-900">{n}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className={`h-full rounded-full ${STATUS_META[s].dot}`} style={{ width: `${pct}%` }} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <FolderOpen className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold text-navy-900">Portfolio</p>
                <p className="text-xs text-muted">
                  {d.portfolio.published} published of {d.portfolio.total} projects
                </p>
              </div>
            </div>
            <AdminLink href="/admin/portfolio" variant="secondary" className="mt-4 w-full">
              Manage samples
            </AdminLink>
          </Card>
        </div>
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}
