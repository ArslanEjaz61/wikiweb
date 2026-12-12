import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  Download,
  FileText,
  Hash,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Tag,
  Trash2,
  Zap,
} from "lucide-react";
import { getQuote } from "@/lib/admin-data";
import { PLAN_LABELS } from "@/lib/admin-constants";
import { deleteQuoteAction } from "@/app/admin/actions";
import { Card, CardHeader, PageSkeleton, StatusBadge, formatBytes, formatDate } from "@/components/admin/ui";
import { ConfirmActionButton } from "@/components/admin/buttons";
import { btnCls } from "@/components/admin/btn-styles";
import { QuoteUpdateForm } from "./QuoteUpdateForm";
import { site } from "@/content/site";

export const metadata = { title: "Quote Request" };

function Detail({ icon: Icon, label, children }: { icon: typeof Mail; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden />
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted">{label}</dt>
        <dd className="mt-0.5 break-words text-sm text-navy-900">{children}</dd>
      </div>
    </div>
  );
}

async function QuoteDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const q = await getQuote(id);
  if (!q) notFound();

  const waNumber = q.phone.replace(/[^\d]/g, "");
  const subject = encodeURIComponent(`Your estimating quote — ${q.trade}`);
  const body = encodeURIComponent(
    `Hi ${q.name.split(" ")[0]},\n\nThank you for sending your plans to ${site.name}.\n\n` +
      `Scope: ${q.trade}\nFixed fee: ${q.quoted_amount ? `$${q.quoted_amount}` : "[amount]"}\nTurnaround: [time]\n\n` +
      `Reply to approve and we'll start your takeoff right away.\n\nBest regards,\n${site.name}\n${site.phone}`,
  );

  return (
    <>
      <div className="mb-3">
        <Link href="/admin/quotes" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-navy-900">
          <ArrowLeft className="h-4 w-4" aria-hidden /> All requests
        </Link>
      </div>

      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">{q.name}</h1>
            <StatusBadge status={q.status} />
            {q.plan === "urgent" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                <Zap className="h-3 w-3" aria-hidden /> Urgent — 1 hour
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-muted">
            {q.company ? `${q.company} · ` : ""}Received {formatDate(q.created_at, true)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`mailto:${q.email}?subject=${subject}&body=${body}`} className={btnCls("primary")}>
            <Mail className="h-4 w-4" aria-hidden /> Email quote
          </a>
          {q.phone && (
            <a href={`tel:${q.phone.replace(/[^\d+]/g, "")}`} className={btnCls("secondary")}>
              <Phone className="h-4 w-4" aria-hidden /> Call
            </a>
          )}
          {waNumber.length >= 8 && (
            <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className={btnCls("secondary")}>
              <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 [&>*]:min-w-0">
        <div className="space-y-6 xl:col-span-2">
          <Card>
            <CardHeader title="Project details" />
            <dl className="grid gap-5 px-6 py-5 sm:grid-cols-2">
              <Detail icon={Layers} label="Trade scope">{q.trade}</Detail>
              <Detail icon={Building2} label="Project type"><span className="capitalize">{q.project_type}</span></Detail>
              <Detail icon={Tag} label="Pricing plan">{PLAN_LABELS[q.plan] ?? q.plan}</Detail>
              <Detail icon={CalendarClock} label="Bid deadline">{q.deadline ? formatDate(q.deadline) : "Not specified"}</Detail>
              <Detail icon={MapPin} label="Project ZIP">{q.zip || "Not specified"}</Detail>
              <Detail icon={Hash} label="Request ID"><span className="font-mono text-xs">{q.id.slice(0, 8)}</span></Detail>
            </dl>
            {q.message && (
              <div className="border-t border-slate-100 px-6 py-5">
                <p className="text-xs font-medium text-muted">Message from client</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-navy-900">{q.message}</p>
              </div>
            )}
          </Card>

          <Card>
            <CardHeader title="Uploaded plans" description={`${q.files.length} file${q.files.length === 1 ? "" : "s"}`} />
            {q.files.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-muted">No files were attached to this request.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {q.files.map((f) => (
                  <li key={f.id} className="flex items-center gap-4 px-6 py-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-red-50 text-red-600">
                      <FileText className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-navy-900">{f.original_name}</span>
                      <span className="block text-xs text-muted">{formatBytes(f.size_bytes)}</span>
                    </span>
                    <a href={`/admin/files/quote/${f.id}`} className={btnCls("secondary", "px-3 py-2")}>
                      <Download className="h-4 w-4" aria-hidden /> Download
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Manage request" description="Track the quote through your pipeline" />
            <div className="px-6 py-5">
              <QuoteUpdateForm id={q.id} status={q.status} quotedAmount={q.quoted_amount} notes={q.admin_notes} />
            </div>
          </Card>

          <Card>
            <CardHeader title="Contact" />
            <dl className="space-y-4 px-6 py-5">
              <Detail icon={Mail} label="Email">
                <a href={`mailto:${q.email}`} className="text-brand-600 hover:underline">{q.email}</a>
              </Detail>
              <Detail icon={Phone} label="Phone / WhatsApp">{q.phone || "Not provided"}</Detail>
              <Detail icon={Building2} label="Company">{q.company || "Not provided"}</Detail>
            </dl>
          </Card>

          <div className="flex justify-end">
            <ConfirmActionButton
              action={deleteQuoteAction.bind(null, q.id)}
              confirmText={`Delete the request from ${q.name} and all uploaded files? This cannot be undone.`}
            >
              <Trash2 className="h-4 w-4" aria-hidden /> Delete request
            </ConfirmActionButton>
          </div>
        </div>
      </div>
    </>
  );
}

export default function QuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <QuoteDetail params={params} />
    </Suspense>
  );
}
