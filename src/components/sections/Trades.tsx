import Image from "next/image";
import { Building, HardHat, PaintRoller } from "lucide-react";
import { tradeGroups } from "@/content/site";
import { Container, SectionHeading } from "@/components/ui";
import siteImage from "../../../public/images/florida-construction-site.jpg";
import markupImage from "../../../public/images/blueprint-takeoff-markup.jpg";

const icons = [Building, PaintRoller, HardHat];

export function Trades({ showImages = true }: { showImages?: boolean }) {
  return (
    <section className="bg-blueprint-light bg-brand-50 py-20 sm:py-24" aria-labelledby="trades-title">
      <Container>
        <SectionHeading
          id="trades-title"
          eyebrow="Every trade, every division"
          title="Our Trades Coverage (All 16 CSI Divisions)"
          intro="We provide accurate quantity takeoffs across every construction trade for residential, commercial, retail, hospitality, and industrial builders nationwide."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {tradeGroups.map((group, i) => {
            const Icon = icons[i];
            return (
              <article key={group.title} className="overflow-hidden rounded-2xl bg-white shadow-card">
                <header className="flex items-center gap-3 bg-navy-900 px-6 py-5">
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-500/20 text-brand-400">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="font-display text-base font-bold text-white">{group.title}</h3>
                </header>
                <div className="h-1 bg-brand-500" aria-hidden />
                <ul className="divide-y divide-brand-100 px-6 py-2">
                  {group.items.map((item) => (
                    <li key={item.name} className="py-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">{item.division}</p>
                      <p className="mt-0.5 text-sm font-medium text-navy-900">{item.name}</p>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {showImages && (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <figure className="group relative overflow-hidden rounded-2xl shadow-card">
              <Image
                src={siteImage}
                alt="High-rise construction site with tower cranes on the Florida coast"
                placeholder="blur"
                sizes="(min-width: 768px) 50vw, 100vw"
                className="h-72 w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 to-transparent p-5 text-sm font-semibold text-white">
                Commercial, residential & industrial projects nationwide
              </figcaption>
            </figure>
            <figure className="group relative overflow-hidden rounded-2xl border border-brand-100 shadow-card">
              <Image
                src={markupImage}
                alt="Color-coded foundation takeoff markup on a blueprint with a scale ruler"
                placeholder="blur"
                sizes="(min-width: 768px) 50vw, 100vw"
                className="h-72 w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 to-transparent p-5 text-sm font-semibold text-white">
                Color-coded takeoffs you can audit line by line
              </figcaption>
            </figure>
          </div>
        )}
      </Container>
    </section>
  );
}
