"use client";

import { useSearchParams } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { loginAction, type FormState } from "../actions";
import { PendingButton, useAdminForm } from "@/components/admin/buttons";
import { Notice } from "@/components/admin/ui";

const fieldCls =
  "block w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-3.5 text-sm text-ink shadow-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25 aria-[invalid=true]:border-red-500";

export function LoginForm() {
  const { state, onSubmit, pending } = useAdminForm<FormState>(loginAction, {});
  const next = useSearchParams().get("next") ?? "";

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />
      {state.error && <Notice tone="error">{state.error}</Notice>}

      <div>
        <label htmlFor="email" className="text-sm font-medium text-navy-900">
          Email
        </label>
        <div className="relative mt-1.5">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            autoFocus
            className={fieldCls}
            aria-invalid={state.fieldErrors?.email ? true : undefined}
          />
        </div>
      </div>

      <div>
        <label htmlFor="password" className="text-sm font-medium text-navy-900">
          Password
        </label>
        <div className="relative mt-1.5">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={fieldCls}
            aria-invalid={state.fieldErrors?.password ? true : undefined}
          />
        </div>
      </div>

      <PendingButton pending={pending} pendingText="Signing in…" className="w-full py-3">
        Sign in
      </PendingButton>
    </form>
  );
}
