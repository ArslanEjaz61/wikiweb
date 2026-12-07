import { brands } from "@/content/site";
import { Container, SectionHeading } from "@/components/ui";

export function Brands() {
  return (
    <section className="bg-blueprint-light border-y border-brand-100 bg-brand-50 py-20 sm:py-24" aria-labelledby="brands-title">
      <Container>
        <SectionHeading
          id="brands-title"
          eyebrow="National build-outs"
          title="Trusted by Contractors Building for Leading Brands"
          intro="Our estimating deliverables support commercial general contractors and specialty subcontractors bidding retail, quick-service restaurant, and commercial build-outs for recognized national brands."
          align="center"
        />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((b) => (
            <li
              key={b.name}
              className="group relative overflow-hidden rounded-xl border border-brand-100 bg-white px-6 py-7 text-center shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="font-display text-xl font-extrabold text-brand-600" aria-hidden>
                {b.mark}
              </span>
              <p className="mt-2 font-display text-lg font-bold uppercase tracking-wide text-navy-900">{b.name}</p>
              <p className="mt-1 text-sm text-muted">{b.scope}</p>
              <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-100 bg-brand-500 transition-transform duration-300" aria-hidden />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
