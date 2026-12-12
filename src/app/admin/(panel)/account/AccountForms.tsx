"use client";

import { useRef } from "react";
import { changePasswordAction, createAdminAction, type FormState } from "@/app/admin/actions";
import { Field, Notice, inputCls, invalid } from "@/components/admin/ui";
import { PendingButton, useAdminForm } from "@/components/admin/buttons";

export function ChangePasswordForm() {
  const ref = useRef<HTMLFormElement>(null);
  const { state, onSubmit, pending } = useAdminForm<FormState>(async (prev, fd) => {
    const res = await changePasswordAction(prev, fd);
    if (res.ok) ref.current?.reset();
    return res;
  }, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-4" noValidate>
      {state.ok && state.message && <Notice tone="success">{state.message}</Notice>}
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <Field label="Current password" name="current" error={fe.current}>
        <input id="current" name="current" type="password" autoComplete="current-password" className={inputCls} {...invalid(fe.current, "current")} />
      </Field>
      <Field label="New password" name="next" error={fe.next} hint="At least 10 characters, with letters and numbers.">
        <input id="next" name="next" type="password" autoComplete="new-password" className={inputCls} {...invalid(fe.next, "next")} />
      </Field>
      <Field label="Confirm new password" name="confirm" error={fe.confirm}>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" className={inputCls} {...invalid(fe.confirm, "confirm")} />
      </Field>
      <PendingButton pending={pending}>Update password</PendingButton>
    </form>
  );
}

export function CreateAdminForm() {
  const ref = useRef<HTMLFormElement>(null);
  const { state, onSubmit, pending } = useAdminForm<FormState>(async (prev, fd) => {
    const res = await createAdminAction(prev, fd);
    if (res.ok) ref.current?.reset();
    return res;
  }, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-4" noValidate>
      {state.ok && state.message && <Notice tone="success">{state.message}</Notice>}
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" name="new_name" error={fe.name}>
          <input id="new_name" name="name" autoComplete="off" className={inputCls} {...invalid(fe.name, "new_name")} />
        </Field>
        <Field label="Email" name="new_email" error={fe.email}>
          <input id="new_email" name="email" type="email" autoComplete="off" className={inputCls} {...invalid(fe.email, "new_email")} />
        </Field>
      </div>
      <Field label="Temporary password" name="new_password" error={fe.password} hint="Share it privately; they can change it after signing in.">
        <input id="new_password" name="password" type="password" autoComplete="new-password" className={inputCls} {...invalid(fe.password, "new_password")} />
      </Field>
      <PendingButton pending={pending} variant="secondary">
        Create admin
      </PendingButton>
    </form>
  );
}
