import { Check, Zap } from "lucide-react";
import { pricingPlans, site } from "@/content/site";
import { ButtonLink, Container, SectionHeading } from "@/components/ui";

export function Pricing() {
  return (
    <section className="py-20 sm:py-24" aria-labelledby="pricing-title">
      <Container>
        <SectionHeading
          id="pricing-title"
          eyebrow="Transparent pricing"
          title="Pricing Plans"
          intro="Flexible estimating packages built for subcontractors, custom builders, and commercial general contractors—including rush 1-hour turnaround support."
          align="center"
        />

        <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3">
          {pricingPlans.map((plan) => {
            const dark = plan.featured;
            const isCall = plan.price.startsWith("Call");
            return (
              <article
                key={plan.id}
                className={`relative flex flex-col rounded-2xl p-7 transition duration-300 hover:-translate-y-1 ${
                  dark
                    ? "bg-navy-900 text-white shadow-lift ring-2 ring-brand-500 lg:-my-4 lg:py-11"
                    : "border border-brand-100 bg-white shadow-card hover:shadow-lift"
                }`}
              >
                {dark && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-4 py-1 text-xs font-bold uppercase tracking-wider text-navy-900 shadow">
                    Best Value
                  </span>
                )}
                {plan.id === "urgent" && (
                  <span className="absolute right-5 top-5 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold uppercase text-amber-700">
                    <Zap className="h-3 w-3" aria-hidden /> Rush
                  </span>
                )}

                <h3 className={`font-display text-sm font-bold uppercase tracking-wider ${dark ? "text-brand-400" : "text-brand-600"}`}>
                  {plan.name}
                </h3>
                <p className={`mt-1 text-sm ${dark ? "text-white/60" : "text-muted"}`}>{plan.eyebrow}</p>
                <p className="mt-4 flex items-baseline gap-2">
                  <span className={`font-display font-extrabold tracking-tight ${isCall ? "text-3xl" : "text-5xl"} ${dark ? "text-white" : "text-navy-900"}`}>
                    {plan.price}
                  </span>
                  {plan.priceNote && (
                    <span className={`text-sm font-semibold ${dark ? "text-white/70" : "text-muted"}`}>{plan.priceNote}</span>
                  )}
                </p>

                <div className="mt-6 grid gap-2.5">
                  {isCall ? (
                    <ButtonLink href={site.phoneHref} variant="dark">
                      Call Now — {site.phone}
                    </ButtonLink>
                  ) : (
                    <ButtonLink href={`/contact?plan=${plan.id}#quote`} variant={dark ? "primary" : "dark"}>
                      Get Started
                    </ButtonLink>
                  )}
                  <div className="grid grid-cols-2 gap-2.5">
                    <ButtonLink href="/portfolio" variant={dark ? "outline-light" : "outline"} className="px-3">
                      Samples
                    </ButtonLink>
                    <ButtonLink href={`/contact?plan=${plan.id}#quote`} variant={dark ? "ghost-light" : "outline"} className="px-3">
                      Upload Plans
                    </ButtonLink>
                  </div>
                </div>

                <div className={`mt-7 border-t pt-6 ${dark ? "border-white/10" : "border-brand-100"}`}>
                  <p className={`text-sm font-semibold ${dark ? "text-white" : "text-navy-900"}`}>Features</p>
                  <p className={`mt-1 text-sm ${dark ? "text-white/65" : "text-muted"}`}>{plan.intro}</p>
                  <ul className="mt-4 space-y-2.5">
                    {plan.features.map((f) => (
                      <li key={f} className={`flex gap-2.5 text-sm ${dark ? "text-white/85" : "text-ink"}`}>
                        <span className={`mt-0.5 grid h-4.5 w-4.5 shrink-0 place-items-center rounded ${dark ? "bg-brand-500" : "bg-navy-900"}`}>
                          <Check className={`h-3 w-3 ${dark ? "text-navy-900" : "text-brand-400"}`} strokeWidth={3} aria-hidden />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
