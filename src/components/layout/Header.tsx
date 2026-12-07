"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { navLinks, site } from "@/content/site";
import { ButtonLink, Container } from "@/components/ui";
import { Logo } from "./Logo";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  // Close the mobile menu after navigation.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <div className="hidden bg-navy-950 text-[13px] text-white/75 md:block">
        <Container className="flex h-10 items-center justify-between gap-6">
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-brand-400" aria-hidden />
            {site.location} <span className="text-white/30">•</span> {site.locationNote}
          </p>
          <div className="flex items-center gap-5">
            <a href={site.phoneHref} className="flex items-center gap-2 hover:text-white">
              <Phone className="h-3.5 w-3.5 text-brand-400" aria-hidden />
              {site.phone}
            </a>
            <a href={`mailto:${site.email}`} className="flex items-center gap-2 hover:text-white">
              <Mail className="h-3.5 w-3.5 text-brand-400" aria-hidden />
              {site.email}
            </a>
          </div>
        </Container>
      </div>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-900/95 backdrop-blur supports-[backdrop-filter]:bg-navy-900/85">
        <Container className="flex h-18 items-center justify-between gap-6">
          <Logo />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`relative rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      isActive(link.href) ? "text-white" : "text-white/70 hover:text-white"
                    }`}
                  >
                    {link.label}
                    {isActive(link.href) && (
                      <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand-400" aria-hidden />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <ButtonLink href="/contact#quote" className="hidden px-4 py-2.5 sm:inline-flex">
              Free Quote
            </ButtonLink>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-white/10 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </Container>
        <div className="h-0.5 bg-gradient-to-r from-brand-600 via-brand-400 to-brand-600" aria-hidden />

        {open && (
          <nav
            id="mobile-nav"
            aria-label="Mobile"
            className="absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] overflow-y-auto bg-navy-900 lg:hidden"
          >
            <Container className="py-6">
              <ul className="space-y-1">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={isActive(link.href) ? "page" : undefined}
                      className={`block rounded-lg px-4 py-3 text-base font-medium ${
                        isActive(link.href) ? "bg-white/10 text-white" : "text-white/75 hover:bg-white/5"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-6 space-y-3 border-t border-white/10 pt-6 text-sm text-white/75">
                <ButtonLink href="/contact#quote" className="w-full">
                  Upload Plans for Free Quote
                </ButtonLink>
                <a href={site.phoneHref} className="flex items-center gap-2 px-1 pt-2">
                  <Phone className="h-4 w-4 text-brand-400" aria-hidden /> {site.phone}
                </a>
                <a href={`mailto:${site.email}`} className="flex items-center gap-2 px-1">
                  <Mail className="h-4 w-4 text-brand-400" aria-hidden /> {site.email}
                </a>
              </div>
            </Container>
          </nav>
        )}
      </header>
    </>
  );
}
