"use client";

import { Building2, DollarSign, MapPinned, Users } from "lucide-react";
import { saveStatsAction, type FormState } from "@/app/admin/actions";
import type { StatItem } from "@/lib/content";
import { Notice, inputCls, invalid } from "@/components/admin/ui";
import { PendingButton, useAdminForm } from "@/components/admin/buttons";

const icons = [Building2, Users, DollarSign, MapPinned];

export function StatsForm({ stats }: { stats: StatItem[] }) {
  const { state, onSubmit, pending } = useAdminForm<FormState>(saveStatsAction, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {state.ok && state.message && <Notice tone="success">{state.message}</Notice>}
      {state.error && <Notice tone="error">{state.error}</Notice>}

      <div className="grid gap-4 md:grid-cols-2">
        {stats.map((s, i) => {
          const Icon = icons[i];
          return (
            <div key={i} className="rounded-xl border border-slate-200 p-4">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-navy-900 text-brand-400">
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                </span>
                Statistic {i + 1}
              </div>
              <div className="grid grid-cols-[8rem_1fr] gap-3">
                <div>
                  <label htmlFor={`value_${i}`} className="text-xs font-medium text-navy-900">
                    Number
                  </label>
                  <input
                    id={`value_${i}`}
                    name={`value_${i}`}
                    defaultValue={s.value}
                    placeholder="1,200+"
                    className={`${inputCls} font-display font-bold`}
                    {...invalid(fe[`value_${i}`], `value_${i}`)}
                  />
                  {fe[`value_${i}`] && (
                    <p id={`value_${i}-error`} className="mt-1 text-xs text-red-600">
                      {fe[`value_${i}`]}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor={`label_${i}`} className="text-xs font-medium text-navy-900">
                    Label
                  </label>
                  <input
                    id={`label_${i}`}
                    name={`label_${i}`}
                    defaultValue={s.label}
                    className={inputCls}
                    {...invalid(fe[`label_${i}`], `label_${i}`)}
                  />
                  {fe[`label_${i}`] && (
                    <p id={`label_${i}-error`} className="mt-1 text-xs text-red-600">
                      {fe[`label_${i}`]}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <PendingButton pending={pending}>Save statistics</PendingButton>
      </div>
    </form>
  );
}
