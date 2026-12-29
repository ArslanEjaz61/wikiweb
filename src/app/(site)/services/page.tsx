import type { Metadata } from "next";
import { Calculator, ClipboardList, FileSpreadsheet, Layers, Timer, Users } from "lucide-react";
import { services } from "@/content/site";
import { Container, PageHero } from "@/components/ui";
import { Process } from "@/components/sections/Process";
import { ContactBand } from "@/components/sections/ContactBand";

export const metadata: Metadata = {
  title: "Our Services",
  description:
    "Quantity takeoffs, itemized cost estimates, color-coded PDF markups, bid consultation, rush 1-hour estimates and monthly estimating packages.",
};

const icons = [Layers, FileSpreadsheet, ClipboardList, Users, Timer, Calculator];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Services"
        title="Pre-construction estimating, done for you"
        intro="From a single-trade takeoff to a fully outsourced estimating department — every deliverable is audited by a senior estimator before it reaches your inbox."
      />
      <section className="py-20 sm:py-24" aria-label="Services">
        <Container>
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => {
              const Icon = icons[i];
              return (
                <li
                  key={s.title}
                  className="group rounded-2xl border border-brand-100 bg-white p-7 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy-900 text-brand-400 transition-colors group-hover:bg-brand-500 group-hover:text-navy-900">
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h2 className="mt-6 font-display text-lg font-bold text-navy-900">{s.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>
      <div className="bg-brand-50">
        <Process />
      </div>
      <ContactBand />
    </>
  );
}
