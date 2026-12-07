import { Database, ShieldCheck, Wrench } from "lucide-react";
import { aboutFacts, site } from "@/content/site";
import { Container, SectionHeading } from "@/components/ui";

const icons = [Wrench, Database, ShieldCheck];

export function About() {
  return (
    <section className="py-20 sm:py-24" aria-labelledby="about-title">
      <Container className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <SectionHeading id="about-title" eyebrow="Who we are" title="About Pearson Estimating" />
          <p className="mt-5 text-lg leading-relaxed text-muted">
            Headquartered in Florida, Pearson Estimating provides accurate, audit-verified construction cost
            estimating services across all 50 U.S. states. Our team of specialized civil, structural, and MEP
            estimators uses PlanSwift, Bluebeam Revu, and Trimble alongside ZIP-code-indexed pricing databases to
            help contractors win profitable bids.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Every estimate undergoes a two-tier senior quality check before delivery.
          </p>
          <p className="mt-6 text-sm text-muted">
            Career inquiries:{" "}
            <a href={`mailto:${site.hrEmail}`} className="font-semibold text-brand-600 hover:text-navy-900">
              {site.hrEmail}
            </a>
          </p>
        </div>

        <ul className="grid gap-4">
          {aboutFacts.map((f, i) => {
            const Icon = icons[i];
            return (
              <li key={f.title} className="flex gap-5 rounded-2xl border border-brand-100 bg-white p-6 shadow-card">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy-900 text-brand-400">
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <div>
                  <h3 className="font-display font-bold text-navy-900">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{f.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
