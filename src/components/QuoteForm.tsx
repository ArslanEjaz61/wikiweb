"use client";

import { useSearchParams } from "next/navigation";
import { useId, useRef, useState, type DragEvent, type FormEvent } from "react";
import { CheckCircle2, FileUp, Loader2, X } from "lucide-react";
import { PLAN_OPTIONS, TRADE_OPTIONS, UPLOAD_RULES, type QuoteResponse } from "@/lib/quote-schema";
import { site } from "@/content/site";
import { Button } from "@/components/ui";

type FieldErrors = NonNullable<Extract<QuoteResponse, { ok: false }>["fieldErrors"]>;

const planLabels: Record<(typeof PLAN_OPTIONS)[number], string> = {
  "single-trade": "Single Trade (from $130)",
  monthly: "Monthly Package (from $2000/mo)",
  urgent: "Urgent — within 1 hour",
  "not-sure": "Not sure yet",
};

const inputCls =
  "mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink shadow-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25 aria-[invalid=true]:border-red-500";

function formatBytes(n: number) {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`;
}

function Field({
  label,
  name,
  error,
  required,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-medium text-navy-900">
        {label} {required && <span className="text-red-600" aria-hidden>*</span>}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function QuoteForm() {
  const params = useSearchParams();
  const initialPlan = PLAN_OPTIONS.find((p) => p === params.get("plan")) ?? "not-sure";
  const sample = params.get("sample")?.slice(0, 200);

  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const fileInput = useRef<HTMLInputElement>(null);
  const formId = useId();

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    setFiles((prev) => {
      const merged = [...prev];
      for (const f of Array.from(list)) {
        if (!merged.some((m) => m.name === f.name && m.size === f.size)) merged.push(f);
      }
      return merged.slice(0, UPLOAD_RULES.maxFiles);
    });
    setFieldErrors((e) => ({ ...e, files: undefined }));
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const data = new FormData(e.currentTarget);
    data.delete("files");
    for (const f of files) data.append("files", f);

    setStatus("sending");
    try {
      const res = await fetch("/api/quote", { method: "POST", body: data });
      const body = (await res.json().catch(() => null)) as QuoteResponse | null;
      if (!body) throw new Error("bad response");
      if (body.ok) {
        setStatus("done");
        return;
      }
      setError(body.error);
      setFieldErrors(body.fieldErrors ?? {});
    } catch {
      setError(`Network error. Please try again, or email us at ${site.email}.`);
    }
    setStatus("idle");
  }

  if (status === "done") {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center" role="status">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden />
        <h3 className="mt-4 font-display text-2xl font-bold text-navy-900">Thank you — your plans are in!</h3>
        <p className="mx-auto mt-2 max-w-md text-muted">
          A senior estimator will review your request and send a fixed-fee quote within 5–10 minutes during
          business hours. For rush bids, call <a href={site.phoneHref} className="font-semibold text-brand-600">{site.phone}</a>.
        </p>
      </div>
    );
  }

  const err = (k: keyof FieldErrors) => fieldErrors[k];
  const a11y = (k: keyof FieldErrors) =>
    err(k) ? { "aria-invalid": true as const, "aria-describedby": `${k}-error` } : {};

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5" aria-describedby={error ? `${formId}-err` : undefined}>
      {/* Honeypot — hidden from people and assistive tech */}
      <div className="hidden" aria-hidden>
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="name" error={err("name")} required>
          <input id="name" name="name" required autoComplete="name" className={inputCls} {...a11y("name")} />
        </Field>
        <Field label="Email" name="email" error={err("email")} required>
          <input id="email" name="email" type="email" required autoComplete="email" className={inputCls} {...a11y("email")} />
        </Field>
        <Field label="Phone / WhatsApp" name="phone" error={err("phone")}>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className={inputCls} {...a11y("phone")} />
        </Field>
        <Field label="Company" name="company" error={err("company")}>
          <input id="company" name="company" autoComplete="organization" className={inputCls} {...a11y("company")} />
        </Field>
        <Field label="Trade scope" name="trade" error={err("trade")} required>
          <select id="trade" name="trade" required defaultValue="" className={inputCls} {...a11y("trade")}>
            <option value="" disabled>
              Select a trade…
            </option>
            {TRADE_OPTIONS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="Project type" name="projectType" error={err("projectType")}>
          <select id="projectType" name="projectType" defaultValue="commercial" className={inputCls}>
            <option value="commercial">Commercial</option>
            <option value="residential">Residential</option>
            <option value="industrial">Industrial</option>
            <option value="other">Other</option>
          </select>
        </Field>
        <Field label="Pricing plan" name="plan" error={err("plan")}>
          <select id="plan" name="plan" defaultValue={initialPlan} className={inputCls}>
            {PLAN_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {planLabels[p]}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Project ZIP" name="zip" error={err("zip")}>
            <input id="zip" name="zip" inputMode="numeric" placeholder="33101" className={inputCls} {...a11y("zip")} />
          </Field>
          <Field label="Bid deadline" name="deadline" error={err("deadline")}>
            <input id="deadline" name="deadline" type="date" className={inputCls} {...a11y("deadline")} />
          </Field>
        </div>
      </div>

      <Field label="Project details" name="message" error={err("message")}>
        <textarea
          id="message"
          name="message"
          rows={4}
          defaultValue={sample ? `I'd like to see the sample: ${sample}` : ""}
          placeholder="Scope, addenda, specific items to include or exclude…"
          className={inputCls}
          {...a11y("message")}
        />
      </Field>

      <div>
        <p className="text-sm font-medium text-navy-900">Project plans</p>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`mt-1.5 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
            dragging ? "border-brand-500 bg-brand-50" : err("files") ? "border-red-400" : "border-slate-300 bg-slate-50/60"
          }`}
        >
          <FileUp className="mx-auto h-8 w-8 text-brand-600" aria-hidden />
          <p className="mt-2 text-sm text-ink">
            Drag & drop plans here, or{" "}
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="font-semibold text-brand-600 underline-offset-2 hover:underline"
            >
              browse files
            </button>
          </p>
          <p className="mt-1 text-xs text-muted">
            PDF, DWG, DXF, ZIP, PNG, JPG · up to {UPLOAD_RULES.maxFiles} files · 25 MB each
          </p>
          <input
            ref={fileInput}
            id="files"
            type="file"
            name="files"
            multiple
            accept={UPLOAD_RULES.extensions.join(",")}
            className="sr-only"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
            {...a11y("files")}
          />
        </div>
        {err("files") && (
          <p id="files-error" className="mt-1.5 text-xs font-medium text-red-600">
            {err("files")}
          </p>
        )}
        {files.length > 0 && (
          <ul className="mt-3 space-y-2">
            {files.map((f) => (
              <li key={f.name + f.size} className="flex items-center justify-between gap-3 rounded-lg bg-brand-50 px-3 py-2 text-sm">
                <span className="truncate text-navy-900">{f.name}</span>
                <span className="flex shrink-0 items-center gap-3 text-xs text-muted">
                  {formatBytes(f.size)}
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((x) => x !== f))}
                    className="rounded p-0.5 hover:bg-white hover:text-red-600"
                    aria-label={`Remove ${f.name}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && (
        <p id={`${formId}-err`} role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      <Button type="submit" disabled={status === "sending"} className="w-full py-3.5 text-base">
        {status === "sending" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          "Request My Free Quote"
        )}
      </Button>
      <p className="text-center text-xs text-muted">Your plans are kept confidential and used only to prepare your estimate.</p>
    </form>
  );
}
