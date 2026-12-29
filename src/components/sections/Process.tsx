import { ClipboardCheck, FileUp, Ruler, Timer } from "lucide-react";
import { processSteps } from "@/content/site";
import { Container, SectionHeading } from "@/components/ui";

const icons = [FileUp, Timer, Ruler, ClipboardCheck];

export function Process() {
  return (
    <section className="py-20 sm:py-24" aria-labelledby="process-title">
      <Container>
        <SectionHeading
          id="process-title"
          eyebrow="Simple 4-step workflow"
          title="How Our Estimating Process Works"
          intro="Send us your project plans and receive bid-ready takeoffs in four clear steps—built to help subcontractors and general contractors submit more bids without expanding in-house overhead."
        />
        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((step, i) => {
            const Icon = icons[i];
            return (
              <li
                key={step.title}
                className="group relative rounded-2xl border border-brand-100 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy-900 text-brand-400 transition-colors group-hover:bg-brand-500 group-hover:text-navy-900">
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <span className="font-display text-4xl font-extrabold text-brand-100" aria-hidden>
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-lg font-bold text-navy-900">
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
