import type { Metadata } from "next";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { getAdmin } from "@/lib/auth";
import { getNewQuoteCount } from "@/lib/admin-data";
import { logoutAction } from "../actions";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin | Pearson Estimating" },
  robots: { index: false, follow: false },
};

async function NewCount() {
  const admin = await getAdmin();
  if (!admin) return null;
  const n = await getNewQuoteCount();
  if (!n) return null;
  return (
    <span className="rounded-full bg-brand-500 px-2 py-0.5 text-[11px] font-bold text-navy-900" aria-label={`${n} new`}>
      {n}
    </span>
  );
}

async function UserMenu() {
  const admin = await getAdmin();
  if (!admin) return null;
  const initials = admin.name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div className="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2.5">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white" aria-hidden>
        {initials}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-white">{admin.name}</span>
        <span className="block truncate text-xs text-white/50">{admin.email}</span>
      </span>
      <form action={logoutAction}>
        <button type="submit" className="rounded-md p-1.5 text-white/60 hover:bg-white/10 hover:text-white" title="Sign out" aria-label="Sign out">
          <LogOut className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-slate-50">
      <Suspense
        fallback={
          <>
            <div className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-navy-900 lg:block" aria-hidden />
            <div className="sticky top-0 z-30 h-14 bg-navy-900 lg:hidden" aria-hidden />
          </>
        }
      >
      <AdminSidebar
        newCount={
          <Suspense fallback={null}>
            <NewCount />
          </Suspense>
        }
        userMenu={
          <Suspense fallback={<div className="h-13 animate-pulse rounded-lg bg-white/5" />}>
            <UserMenu />
          </Suspense>
        }
      />
      </Suspense>
      <div className="lg:pl-64">
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
