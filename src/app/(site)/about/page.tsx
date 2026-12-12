import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { About } from "@/components/sections/About";
import { Stats } from "@/components/sections/Stats";
import { ContactBand } from "@/components/sections/ContactBand";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Florida-headquartered construction estimating firm serving all 50 states with PlanSwift, Bluebeam and RSMeans-backed estimates.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Estimators who think like contractors"
        intro="Specialized civil, structural and MEP estimators helping subcontractors and GCs win profitable bids nationwide."
      />
      <div className="bg-navy-900 pt-4">
        <Stats />
      </div>
      <About />
      <ContactBand />
    </>
  );
}
