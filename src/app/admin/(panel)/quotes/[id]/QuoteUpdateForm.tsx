"use client";

import { updateQuoteAction, type FormState } from "@/app/admin/actions";
import { QUOTE_STATUSES, STATUS_META, type QuoteStatus } from "@/lib/admin-constants";
import { Field, Notice, inputCls, invalid } from "@/components/admin/ui";
import { PendingButton, useAdminForm } from "@/components/admin/buttons";

export function QuoteUpdateForm({
  id,
  status,
  quotedAmount,
  notes,
}: {
  id: string;
  status: QuoteStatus;
  quotedAmount: string | null;
  notes: string;
}) {
  const { state, onSubmit, pending } = useAdminForm<FormState>(updateQuoteAction.bind(null, id), {});
  const fe = state.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {state.ok && state.message && <Notice tone="success">{state.message}</Notice>}
      {state.error && <Notice tone="error">{state.error}</Notice>}

      <Field label="Status" name="status" error={fe.status}>
        <select id="status" name="status" defaultValue={status} className={inputCls}>
          {QUOTE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_META[s].label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Quoted amount (USD)" name="quoted_amount" error={fe.quoted_amount} hint="Fixed fee you quoted the client.">
        <div className="relative">
          <span className="pointer-events-none absolute left-3.5 top-1/2 mt-0.75 -translate-y-1/2 text-sm text-muted">$</span>
          <input
            id="quoted_amount"
            name="quoted_amount"
            inputMode="decimal"
            defaultValue={quotedAmount ?? ""}
            placeholder="0.00"
            className={`${inputCls} pl-7`}
            {...invalid(fe.quoted_amount, "quoted_amount")}
          />
        </div>
      </Field>

      <Field label="Internal notes" name="admin_notes" error={fe.admin_notes} hint="Only visible to admins.">
        <textarea
          id="admin_notes"
          name="admin_notes"
          rows={6}
          defaultValue={notes}
          placeholder="Estimator assigned, scope clarifications, follow-up dates…"
          className={inputCls}
          {...invalid(fe.admin_notes, "admin_notes")}
        />
      </Field>

      <PendingButton pending={pending} className="w-full">Save changes</PendingButton>
    </form>
  );
}
