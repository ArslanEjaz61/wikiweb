import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, Mail, MessageCircle, Phone } from "lucide-react";
import { site } from "@/content/site";
import { Container, PageHero } from "@/components/ui";
import { QuoteForm } from "@/components/QuoteForm";
import { ContactBand } from "@/components/sections/ContactBand";

export const metadata: Metadata = {
  title: "Contact Us & Request a Quote",
  description: "Upload your plans and receive a fixed-fee estimating quote within 5–10 minutes.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact Us"
        title="Upload your plans. Get a quote in minutes."
        intro="Send your drawings, trade scope and bid deadline — a senior estimator replies with a fixed-fee quote and turnaround schedule."
      />

      <section id="quote" className="scroll-mt-24 bg-brand-50 py-16 sm:py-20" aria-labelledby="quote-title">
        <Container className="grid gap-10 lg:grid-cols-[1fr_22rem]">
          <div className="rounded-2xl bg-white p-6 shadow-card sm:p-10">
            <h2 id="quote-title" className="font-display text-2xl font-bold text-navy-900">
              Request a Free Quote
            </h2>
            <p className="mt-1 mb-8 text-sm text-muted">Fields marked * are required.</p>
            <Suspense fallback={<div className="h-[40rem] animate-pulse rounded-xl bg-slate-100" />}>
              <QuoteForm />
            </Suspense>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl bg-navy-900 p-7 text-white">
              <h2 className="font-display text-lg font-bold">Need it today?</h2>
              <p className="mt-2 text-sm text-white/70">Our rush desk turns around urgent estimates within 1 hour.</p>
              <a href={site.phoneHref} className="mt-5 flex items-center gap-3 font-semibold hover:text-brand-400">
                <Phone className="h-5 w-5 text-brand-400" aria-hidden /> {site.phone}
              </a>
              <a
                href={site.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex items-center gap-3 font-semibold hover:text-brand-400"
              >
                <MessageCircle className="h-5 w-5 text-brand-400" aria-hidden /> WhatsApp us
              </a>
              <a href={`mailto:${site.email}`} className="mt-3 flex items-center gap-3 break-all font-semibold hover:text-brand-400">
                <Mail className="h-5 w-5 shrink-0 text-brand-400" aria-hidden /> {site.email}
              </a>
            </div>
            <div className="rounded-2xl border border-brand-100 bg-white p-7">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
                <Clock className="h-5 w-5 text-brand-600" aria-hidden /> What happens next
              </h2>
              <ol className="mt-4 space-y-3 text-sm text-muted">
                <li><strong className="text-navy-900">1.</strong> We review your plan set.</li>
                <li><strong className="text-navy-900">2.</strong> You get a fixed-fee quote in 5–10 min.</li>
                <li><strong className="text-navy-900">3.</strong> Approve, and we start your takeoff.</li>
                <li><strong className="text-navy-900">4.</strong> Receive PDF markup + Excel estimate.</li>
              </ol>
            </div>
          </aside>
        </Container>
      </section>

      <ContactBand showCta={false} />
    </>
  );
}
