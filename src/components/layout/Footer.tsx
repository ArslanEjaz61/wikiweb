import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { navLinks, site } from "@/content/site";
import { Container } from "@/components/ui";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-navy-950 text-white/70">
      <div className="h-1 bg-gradient-to-r from-brand-600 via-brand-400 to-brand-600" aria-hidden />
      <Container className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-5 max-w-md text-sm leading-relaxed">
            Audit-verified construction cost estimating for subcontractors and general contractors across all 50
            U.S. states — color-coded PDF markups and itemized Excel estimates priced to your ZIP code.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Company</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Get in touch</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden />
              {site.location}
            </li>
            <li>
              <a href={site.phoneHref} className="flex gap-3 hover:text-white">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden />
                {site.phone}
              </a>
            </li>
            <li>
              <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="flex gap-3 hover:text-white">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden />
                WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="flex gap-3 break-all hover:text-white">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden />
                {site.email}
              </a>
            </li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {site.name} • {site.location}
          </p>
          <p>Careers: <a href={`mailto:${site.hrEmail}`} className="hover:text-white">{site.hrEmail}</a></p>
        </Container>
      </div>
    </footer>
  );
}
