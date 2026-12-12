"use client";

import { useState, type DragEvent } from "react";
import { FileSpreadsheet, FileText, UploadCloud, X } from "lucide-react";
import { savePortfolioAction, type FormState } from "@/app/admin/actions";
import { CATEGORY_LABELS, PORTFOLIO_CATEGORIES } from "@/lib/admin-constants";
import type { PortfolioProject } from "@/lib/admin-data";
import { Card, CardHeader, Field, Notice, formatBytes, inputCls, invalid } from "@/components/admin/ui";
import { AdminLink, PendingButton, useAdminForm } from "@/components/admin/buttons";

const MAX = 25 * 1024 * 1024;

function FileDrop({
  kind,
  current,
  error,
}: {
  kind: "pdf" | "xlsx";
  current?: { name: string | null; size: string | null } | null;
  error?: string;
}) {
  const isPdf = kind === "pdf";
  const [file, setFile] = useState<File | null>(null);
  const [remove, setRemove] = useState(false);
  const [drag, setDrag] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const inputId = `file-${kind}`;
  const Icon = isPdf ? FileText : FileSpreadsheet;
  const accept = isPdf ? ".pdf" : ".xlsx,.xls,.xlsm";

  const pick = (f: File | undefined | null, input?: HTMLInputElement) => {
    setLocalError(null);
    if (!f) return;
    if (f.size > MAX) {
      setLocalError("File must be under 25 MB.");
      if (input) input.value = "";
      return;
    }
    setFile(f);
    setRemove(false);
  };

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDrag(false);
    const f = e.dataTransfer.files[0];
    const input = document.getElementById(inputId) as HTMLInputElement | null;
    if (f && input) {
      const dt = new DataTransfer();
      dt.items.add(f);
      input.files = dt.files;
      pick(f, input);
    }
  };

  const shownError = localError ?? error;
  const hasCurrent = Boolean(current?.name) && !remove;

  return (
    <div>
      <p className="text-sm font-medium text-navy-900">{isPdf ? "Color-coded PDF markup" : "Excel cost estimate"}</p>
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        className={`mt-1.5 flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
          drag ? "border-brand-500 bg-brand-50" : shownError ? "border-red-400 bg-red-50/40" : "border-slate-300 hover:border-brand-400 hover:bg-slate-50"
        }`}
      >
        <span className={`grid h-11 w-11 place-items-center rounded-xl ${isPdf ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"}`}>
          {file ? <Icon className="h-5 w-5" aria-hidden /> : <UploadCloud className="h-5 w-5" aria-hidden />}
        </span>
        {file ? (
          <>
            <span className="mt-3 max-w-full truncate text-sm font-semibold text-navy-900">{file.name}</span>
            <span className="text-xs text-muted">{formatBytes(file.size)} · click to change</span>
          </>
        ) : (
          <>
            <span className="mt-3 text-sm text-ink">
              <span className="font-semibold text-brand-600">Click to upload</span> or drag & drop
            </span>
            <span className="text-xs text-muted">{isPdf ? "PDF" : "XLSX, XLS"} · max 25 MB</span>
          </>
        )}
        <input
          id={inputId}
          name={kind}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(e) => pick(e.target.files?.[0], e.target)}
          {...invalid(shownError ?? undefined, inputId)}
        />
      </label>
      {shownError && (
        <p id={`${inputId}-error`} className="mt-1.5 text-xs font-medium text-red-600">
          {shownError}
        </p>
      )}

      {current?.name && !file && (
        <div className="mt-2 flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-xs">
          <span className={`min-w-0 truncate ${remove ? "text-slate-400 line-through" : "text-ink"}`}>
            Current: {current.name} ({formatBytes(current.size)})
          </span>
          <label className="flex shrink-0 cursor-pointer items-center gap-1.5 font-medium text-red-600">
            <input type="checkbox" name={`remove_${kind}`} checked={remove} onChange={(e) => setRemove(e.target.checked)} className="accent-red-600" />
            Remove
          </label>
        </div>
      )}
      {file && (
        <button
          type="button"
          onClick={() => {
            setFile(null);
            const input = document.getElementById(inputId) as HTMLInputElement | null;
            if (input) input.value = "";
          }}
          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-red-600"
        >
          <X className="h-3.5 w-3.5" aria-hidden /> {hasCurrent ? "Keep current file" : "Clear selection"}
        </button>
      )}
    </div>
  );
}

export function PortfolioForm({ project }: { project?: PortfolioProject }) {
  const { state, onSubmit, pending } = useAdminForm<FormState>(savePortfolioAction.bind(null, project?.id ?? null), {});
  const fe = state.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-6 xl:grid-cols-3 [&>*]:min-w-0" noValidate>
      <div className="space-y-6 xl:col-span-2">
        {state.error && <Notice tone="error">{state.error}</Notice>}

        <Card>
          <CardHeader title="Project information" description="Shown on each sample card on the website." />
          <div className="grid gap-5 px-6 py-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Project title" name="title" error={fe.title} hint='e.g. "Commercial Concrete Foundation"'>
                <input id="title" name="title" defaultValue={project?.title} className={inputCls} {...invalid(fe.title, "title")} />
              </Field>
            </div>
            <Field label="Project name & location" name="project" error={fe.project} hint='e.g. "Commercial Retail Plaza (FL)"'>
              <input id="project" name="project" defaultValue={project?.project} className={inputCls} {...invalid(fe.project, "project")} />
            </Field>
            <Field label="Category" name="category" error={fe.category}>
              <select id="category" name="category" defaultValue={project?.category ?? "commercial"} className={inputCls}>
                {PORTFOLIO_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Trade scope" name="trade_scope" error={fe.trade_scope} hint='e.g. "Concrete Footings, Slab & Rebar"'>
                <input id="trade_scope" name="trade_scope" defaultValue={project?.trade_scope} className={inputCls} {...invalid(fe.trade_scope, "trade_scope")} />
              </Field>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Sample files" description="Upload the PDF markup and its matching Excel estimate. At least one is required." />
          <div className="grid gap-6 px-6 py-5 md:grid-cols-2">
            <div className="space-y-4">
              <FileDrop kind="pdf" current={project ? { name: project.pdf_original, size: project.pdf_size } : null} error={fe.pdf} />
              <Field label="PDF deliverable description" name="pdf_deliverable" error={fe.pdf_deliverable}>
                <input
                  id="pdf_deliverable"
                  name="pdf_deliverable"
                  defaultValue={project?.pdf_deliverable ?? "Color-Coded Markup Plans"}
                  className={inputCls}
                  {...invalid(fe.pdf_deliverable, "pdf_deliverable")}
                />
              </Field>
            </div>
            <div className="space-y-4">
              <FileDrop kind="xlsx" current={project ? { name: project.xlsx_original, size: project.xlsx_size } : null} error={fe.xlsx} />
              <Field label="Excel deliverable description" name="xlsx_deliverable" error={fe.xlsx_deliverable}>
                <input
                  id="xlsx_deliverable"
                  name="xlsx_deliverable"
                  defaultValue={project?.xlsx_deliverable ?? "Itemized Cost & Quantity Sheet"}
                  className={inputCls}
                  {...invalid(fe.xlsx_deliverable, "xlsx_deliverable")}
                />
              </Field>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader title="Visibility" />
          <div className="space-y-5 px-6 py-5">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                name="published"
                defaultChecked={project?.published ?? true}
                className="mt-0.5 h-4.5 w-4.5 rounded accent-brand-600"
              />
              <span>
                <span className="block text-sm font-semibold text-navy-900">Show on website</span>
                <span className="block text-xs text-muted">Visitors can view and download these sample files.</span>
              </span>
            </label>
            <Field label="Display order" name="sort_order" error={fe.sort_order} hint="Lower numbers appear first.">
              <input
                id="sort_order"
                name="sort_order"
                type="number"
                min={0}
                max={9999}
                defaultValue={project?.sort_order ?? 0}
                className={inputCls}
                {...invalid(fe.sort_order, "sort_order")}
              />
            </Field>
          </div>
        </Card>

        <div className="flex flex-col gap-2">
          <PendingButton pending={pending} pendingText="Uploading & saving…" className="w-full py-3">
            {project ? "Save changes" : "Add to portfolio"}
          </PendingButton>
          <AdminLink href="/admin/portfolio" variant="ghost" className="w-full">
            Cancel
          </AdminLink>
        </div>
      </div>
    </form>
  );
}
