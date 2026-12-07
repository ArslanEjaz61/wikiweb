import { Building2, DollarSign, MapPinned, Users } from "lucide-react";
import { stats } from "@/content/site";
import { Container } from "@/components/ui";

const icons = {
  projects: Building2,
  estimators: Users,
  volume: DollarSign,
  states: MapPinned,
} as const;

export function Stats() {
  return (
    <section aria-label="Company statistics" className="relative z-10 -mt-px bg-navy-900 pb-16">
      <Container>
        <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-white/10 bg-navy-800/60 lg:grid-cols-4">
          {stats.map((s) => {
            const Icon = icons[s.icon];
            return (
              <div
                key={s.label}
                className="flex flex-col items-center gap-2 border-white/10 px-4 py-8 text-center [&:not(:last-child)]:border-r max-lg:[&:nth-child(2)]:border-r-0 max-lg:[&:nth-child(-n+2)]:border-b"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-500/15 text-brand-400">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <dt className="order-last text-sm text-white/65">{s.label}</dt>
                <dd className="font-display text-3xl font-extrabold text-white sm:text-4xl">{s.value}</dd>
              </div>
            );
          })}
        </dl>
      </Container>
    </section>
  );
}
