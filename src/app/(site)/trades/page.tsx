import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { Trades } from "@/components/sections/Trades";
import { Brands } from "@/components/sections/Brands";
import { ContactBand } from "@/components/sections/ContactBand";

export const metadata: Metadata = {
  title: "Our Trades",
  description: "Quantity takeoffs across all 16 CSI divisions — structural, exterior, interior finishes, sitework and MEP.",
};

export default function TradesPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Trades"
        title="Takeoffs across all 16 CSI divisions"
        intro="Concrete to electrical, sitework to finishes — one estimating partner for every scope on your bid list."
      />
      <Trades />
      <Brands />
      <ContactBand />
    </>
  );
}
