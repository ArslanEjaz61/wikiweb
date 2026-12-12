import { Suspense } from "react";
import Link from "next/link";
import { Eye, EyeOff, FileSpreadsheet, FileText, FolderOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { listPortfolio, type PortfolioProject } from "@/lib/admin-data";
import { CATEGORY_LABELS } from "@/lib/admin-constants";
import { deletePortfolioAction, togglePortfolioPublishedAction } from "@/app/admin/actions";
import { Card, EmptyState, Notice, PageHeader, PageSkeleton, formatBytes, formatDate } from "@/components/admin/ui";
import { ActionButton, AdminLink, ConfirmActionButton } from "@/components/admin/buttons";

export const metadata = { title: "Portfolio & Samples" };

function FileChip({ kind, project }: { kind: "pdf" | "xlsx"; project: PortfolioProject }) {
  const isPdf = kind === "pdf";
  const stored = isPdf ? project.pdf_file : project.xlsx_file;
  const original = isPdf ? project.pdf_original : project.xlsx_original;
  const size = isPdf ? project.pdf_size : project.xlsx_size;
  const Icon = isPdf ? FileText : FileSpreadsheet;

  if (!stored) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-xs text-muted">
        <Icon className="h-5 w-5 text-slate-300" aria-hidden />
        No {isPdf ? "PDF markup" : "Excel estimate"}
      </div>
    );
  }
  return (
    <a
      href={`/files/portfolio/${project.id}/${kind}`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5 hover:border-brand-400 hover:bg-brand-50/50"
      title={project.published ? "Open file" : "Publish the project to make this link public"}
    >
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${isPdf ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"}`}>
        <Icon className="h-4.5 w-4.5" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs font-semibold text-navy-900">{original}</span>
        <span className="block text-[11px] text-muted">
          {isPdf ? "PDF" : "Excel"} · {formatBytes(size)}
        </span>
      </span>
    </a>
  );
}

async function PortfolioList({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const [projects, sp] = await Promise.all([listPortfolio(), searchParams]);
  const published = projects.filter((p) => p.published).length;

  return (
    <>
      <PageHeader
        title="Portfolio & Samples"
        description={
          <>
            Each project shows on the website as a downloadable <strong>PDF markup</strong> and its matching{" "}
            <strong>Excel estimate</strong>. {projects.length > 0 && `${published} of ${projects.length} published.`}
          </>
        }
        actions={
          <AdminLink href="/admin/portfolio/new">
            <Plus className="h-4 w-4" aria-hidden /> Add project
          </AdminLink>
        }
      />

      {sp.saved && (
        <div className="mb-6">
          <Notice tone="success">Project saved. The website portfolio has been updated.</Notice>
        </div>
      )}

      {projects.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FolderOpen className="h-6 w-6" />}
            title="No portfolio projects yet"
            body="Upload your first sample — a color-coded PDF markup and its Excel estimate. Until then, the website shows placeholder sample cards."
            action={
              <AdminLink href="/admin/portfolio/new">
                <Plus className="h-4 w-4" aria-hidden /> Add your first project
              </AdminLink>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {projects.map((p) => (
            <Card key={p.id} className={`flex flex-col p-5 ${p.published ? "" : "bg-slate-50/80"}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-brand-700">
                      {CATEGORY_LABELS[p.category as keyof typeof CATEGORY_LABELS] ?? p.category}
                    </span>
                    {p.published ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden /> Live on website
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" aria-hidden /> Hidden
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 font-display text-lg font-bold text-navy-900">
                    <Link href={`/admin/portfolio/${p.id}`} className="hover:underline">
                      {p.title}
                    </Link>
                  </h2>
                  <p className="mt-0.5 text-sm text-muted">
                    {p.project} · {p.trade_scope}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-slate-400" title="Display order">
                  #{p.sort_order}
                </span>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <FileChip kind="pdf" project={p} />
                <FileChip kind="xlsx" project={p} />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                <AdminLink href={`/admin/portfolio/${p.id}`} variant="secondary" className="px-3 py-2">
                  <Pencil className="h-4 w-4" aria-hidden /> Edit
                </AdminLink>
                <ActionButton action={togglePortfolioPublishedAction.bind(null, p.id, !p.published)} className="px-3 py-2">
                  {p.published ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
                  {p.published ? "Hide" : "Publish"}
                </ActionButton>
                <span className="ml-auto text-xs text-slate-400">Updated {formatDate(p.updated_at)}</span>
                <ConfirmActionButton
                  action={deletePortfolioAction.bind(null, p.id)}
                  confirmText={`Delete "${p.title}" and its files from the website? This cannot be undone.`}
                  className="px-3 py-2"
                  title="Delete project"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                  <span className="sr-only">Delete</span>
                </ConfirmActionButton>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

export default function PortfolioAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PortfolioList searchParams={searchParams} />
    </Suspense>
  );
}
