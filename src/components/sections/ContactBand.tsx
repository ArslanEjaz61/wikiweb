import { Briefcase, Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/content/site";
import { ButtonLink, Container, SectionHeading } from "@/components/ui";

const cards = [
  { icon: MapPin, label: "Office Location", value: site.location, href: undefined },
  { icon: Phone, label: "Direct Phone / WhatsApp", value: site.phone, href: site.phoneHref },
  { icon: Mail, label: "Bid & Executive Inquiries", value: site.email, href: `mailto:${site.email}` },
  { icon: Briefcase, label: "Careers & HR", value: site.hrEmail, href: `mailto:${site.hrEmail}` },
];

export function ContactBand({ showCta = true }: { showCta?: boolean }) {
  return (
    <section className="relative overflow-hidden bg-navy-900 py-20 sm:py-24" aria-labelledby="contact-title">
      <div className="bg-blueprint absolute inset-0" aria-hidden />
      <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" aria-hidden />
      <Container className="relative">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            id="contact-title"
            tone="dark"
            eyebrow="Let's talk about your next bid"
            title="Contact Us & Request a Quote"
            intro="Upload your plans and get a fixed-fee quote within 5–10 minutes."
          />
          {showCta && (
            <ButtonLink href="/contact#quote" className="shrink-0 px-6 py-3.5 text-base">
              Upload Plans for Free Quote
            </ButtonLink>
          )}
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ icon: Icon, label, value, href }) => {
            const inner = (
              <>
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-500/15 text-brand-400">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-brand-400">{label}</p>
                <p className="mt-1 break-all font-medium text-white">{value}</p>
              </>
            );
            return (
              <li key={label}>
                {href ? (
                  <a
                    href={href}
                    className="block h-full rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-brand-400/50 hover:bg-white/10"
                  >
                    {inner}
                  </a>
                ) : (
                  <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
