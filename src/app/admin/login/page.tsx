import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { FileSpreadsheet, FolderOpen, Inbox, ShieldCheck } from "lucide-react";
import { getAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In | Pearson Estimating",
  robots: { index: false, follow: false },
};

async function RedirectIfSignedIn() {
  if (await getAdmin()) redirect("/admin");
  return null;
}

const points = [
  { icon: Inbox, text: "Review quote requests and download customer plans" },
  { icon: FolderOpen, text: "Upload PDF markups & Excel estimates to the portfolio" },
  { icon: FileSpreadsheet, text: "Track quoted value, wins and losses" },
];

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>

      <div className="relative hidden overflow-hidden bg-navy-900 lg:block">
        <div className="bg-blueprint absolute inset-0" aria-hidden />
        <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-brand-500/25 blur-3xl" aria-hidden />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-500" aria-hidden>
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-navy-900" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M4 20V4h9a5 5 0 0 1 0 10H8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4 20h16" strokeLinecap="round" />
              </svg>
            </span>
            <span className="leading-none">
              <span className="block font-display text-lg font-extrabold tracking-wide text-white">PEARSON</span>
              <span className="block text-[11px] font-bold tracking-[0.3em] text-brand-400">ESTIMATING</span>
            </span>
          </div>
          <div>
            <h1 className="max-w-md font-display text-4xl font-extrabold leading-tight text-white">
              Run your estimating desk from one place.
            </h1>
            <ul className="mt-8 space-y-4">
              {points.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-white/80">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-brand-400">
                    <Icon className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <p className="flex items-center gap-2 text-xs text-white/50">
            <ShieldCheck className="h-4 w-4" aria-hidden /> Secure, private area for Pearson Estimating staff only.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-slate-50 px-5 py-12">
        <div className="w-full max-w-sm">
          <h2 className="font-display text-2xl font-bold text-navy-900">Admin sign in</h2>
          <p className="mt-1 mb-8 text-sm text-muted">Sign in with your admin email and password.</p>
          <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-slate-200/60" />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
