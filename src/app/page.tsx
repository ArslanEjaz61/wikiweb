import { Hero } from "@/components/sections/Hero";
import { Stats } from "@/components/sections/Stats";
import { Process } from "@/components/sections/Process";
import { Trades } from "@/components/sections/Trades";
import { Pricing } from "@/components/sections/Pricing";
import { Brands } from "@/components/sections/Brands";
import { Portfolio } from "@/components/sections/Portfolio";
import { About } from "@/components/sections/About";
import { ContactBand } from "@/components/sections/ContactBand";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Stats />
      <Process />
      <Trades />
      <Pricing />
      <Brands />
      <Portfolio />
      <div className="bg-brand-50">
        <About />
      </div>
      <ContactBand />
    </>
  );
}
