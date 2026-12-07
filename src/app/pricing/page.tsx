import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { Pricing } from "@/components/sections/Pricing";
import { ContactBand } from "@/components/sections/ContactBand";

export const metadata: Metadata = {
  title: "Pricing Plans",
  description: "Single-trade estimates from $130, monthly packages from $2000, and urgent 1-hour rush estimates.",
};

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing Plans"
        title="Simple, fixed-fee estimating"
        intro="Free quote within 5–10 minutes. No hidden charges, unlimited revisions, and a risk-free refund policy."
      />
      <Pricing />
      <ContactBand />
    </>
  );
}
