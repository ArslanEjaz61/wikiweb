"use client";

import Link from "next/link";
import { useActionState, useTransition, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { btnCls, type Variant } from "./btn-styles";

export function AdminLink({ variant = "primary", className = "", ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={btnCls(variant, className)} {...props} />;
}

/**
 * Like useActionState, but submits via onSubmit so React does NOT reset the form afterwards —
 * typed values and chosen files survive validation errors, and saved values stay visible.
 */
export function useAdminForm<S>(action: (state: S, data: FormData) => Promise<S>, initial: S) {
  const [state, dispatch, pending] = useActionState<S, FormData>(
    action as (state: Awaited<S>, data: FormData) => Promise<S>,
    initial as Awaited<S>,
  );
  const [, start] = useTransition();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    start(() => dispatch(data));
  };
  return { state, onSubmit, pending };
}

export function PendingButton({
  pending,
  children,
  pendingText = "Saving…",
  variant = "primary",
  className = "",
}: {
  pending: boolean;
  children: ReactNode;
  pendingText?: string;
  variant?: Variant;
  className?: string;
}) {
  return (
    <button type="submit" disabled={pending} className={btnCls(variant, className)}>
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {pendingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}

/** Runs a server action after a browser confirmation (for destructive actions). */
export function ConfirmActionButton({
  action,
  confirmText,
  children,
  variant = "danger",
  className = "",
  title,
}: {
  action: () => Promise<void>;
  confirmText: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  title?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      title={title}
      disabled={pending}
      onClick={() => {
        if (window.confirm(confirmText)) start(() => action());
      }}
      className={btnCls(variant, className)}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

/** Runs a server action immediately, with a pending state (for quick toggles). */
export function ActionButton({
  action,
  children,
  variant = "secondary",
  className = "",
  title,
}: {
  action: () => Promise<void>;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  title?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button type="button" title={title} disabled={pending} onClick={() => start(() => action())} className={btnCls(variant, className)}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}
