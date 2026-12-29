"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ExternalLink, FolderOpen, Inbox, LayoutDashboard, Menu, Settings, UserCog, X } from "lucide-react";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/quotes", label: "Quote Requests", icon: Inbox, badge: true },
  { href: "/admin/portfolio", label: "Portfolio & Samples", icon: FolderOpen },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
  { href: "/admin/account", label: "Account & Admins", icon: UserCog },
];

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-3">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-500 shadow-lg shadow-brand-500/30" aria-hidden>
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 text-navy-900" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M4 20V4h9a5 5 0 0 1 0 10H8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 20h16" strokeLinecap="round" />
        </svg>
      </span>
      <span className="leading-none">
        <span className="block font-display text-sm font-extrabold tracking-wide text-white">PEARSON</span>
        <span className="block text-[10px] font-semibold tracking-[0.2em] text-brand-400">ADMIN PANEL</span>
      </span>
    </Link>
  );
}

export function AdminSidebar({ newCount, userMenu }: { newCount: ReactNode; userMenu: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const links = (
    <nav aria-label="Admin" className="flex-1 space-y-1 px-3 py-4">
      {nav.map(({ href, label, icon: Icon, badge }) => {
        const active = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon className={`h-4.5 w-4.5 ${active ? "text-brand-400" : "text-white/50 group-hover:text-white/80"}`} aria-hidden />
            <span className="flex-1">{label}</span>
            {badge && newCount}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="border-t border-white/10 p-3">
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/65 hover:bg-white/5 hover:text-white"
      >
        <ExternalLink className="h-4.5 w-4.5 text-white/50" aria-hidden /> View website
      </a>
      <div className="mt-2">{userMenu}</div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-navy-900 lg:flex">
        <div className="flex h-16 items-center border-b border-white/10 px-5">
          <Brand />
        </div>
        {links}
        {footer}
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between bg-navy-900 px-4 lg:hidden">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-lg p-2 text-white hover:bg-white/10"
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="admin-mobile-nav"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" id="admin-mobile-nav">
          <button type="button" className="absolute inset-0 bg-navy-950/60" aria-label="Close menu" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-navy-900">
            <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
              <Brand />
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 text-white hover:bg-white/10" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            {links}
            {footer}
          </aside>
        </div>
      )}
    </>
  );
}
