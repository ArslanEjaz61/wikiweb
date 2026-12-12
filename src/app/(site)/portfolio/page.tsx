import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { Portfolio } from "@/components/sections/Portfolio";
import { ContactBand } from "@/components/sections/ContactBand";

export const metadata: Metadata = {
  title: "Portfolio & Sample Estimates",
  description: "Sample color-coded PDF markups and matching Excel cost estimates from commercial, residential and QSR projects.",
};

export default function PortfolioPage() {
  return (
    <>
      <PageHero
        eyebrow="Portfolio"
        title="See exactly what you'll receive"
        intro="Each project ships as a color-coded PDF markup plus its matching, editable Excel estimate."
      />
      <Portfolio />
      <ContactBand />
    </>
  );
}
