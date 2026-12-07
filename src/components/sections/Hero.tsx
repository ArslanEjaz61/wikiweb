import Image from "next/image";
import { ArrowRight, CheckCircle2, FileSpreadsheet, FileText } from "lucide-react";
import { site } from "@/content/site";
import { ButtonLink, Container } from "@/components/ui";
import heroImage from "../../../public/images/hero-office.jpg";

const highlights = ["Free quote in 5–10 minutes", "24–48 hr turnaround", "ZIP-code labor & material pricing"];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy-900" aria-labelledby="hero-title">
      <div className="bg-blueprint absolute inset-0" aria-hidden />
      <div className="absolute -left-40 top-1/3 h-[28rem] w-[28rem] rounded-full bg-brand-500/20 blur-3xl" aria-hidden />

      <Container className="relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-24">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-400/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-400">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-400" aria-hidden />
            {site.tagline}
          </p>
          <h1
            id="hero-title"
            className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]"
          >
            Win More Commercial & Residential Bids with{" "}
            <span className="bg-gradient-to-r from-brand-400 to-cyan-200 bg-clip-text text-transparent">
              Audit-Verified Takeoffs
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
            Pearson Estimating delivers color-coded PDF blueprint markups and itemized Excel cost estimates tailored
            to local Florida and U.S. ZIP-code labor and material pricing.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/contact#quote" className="px-6 py-3.5 text-base">
              Upload Plans for Free Quote <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/portfolio" variant="outline-light" className="px-6 py-3.5 text-base">
              Explore Sample Estimates
            </ButtonLink>
          </div>

          <ul className="mt-8 flex flex-col gap-x-6 gap-y-2 text-sm text-white/70 sm:flex-row sm:flex-wrap">
            {highlights.map((h) => (
              <li key={h} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-400" aria-hidden />
                {h}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/40">
            <Image
              src={heroImage}
              alt="Pearson Estimating estimators reviewing blueprints and a 3D structural takeoff in a Florida office"
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-auto w-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/40 to-transparent" aria-hidden />
          </div>

          <div className="absolute -bottom-6 left-4 hidden items-center gap-3 rounded-xl bg-white p-3.5 shadow-lift sm:flex">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-red-50 text-red-600">
              <FileText className="h-5 w-5" aria-hidden />
            </span>
            <div className="text-xs">
              <p className="font-semibold text-navy-900">Color-Coded PDF Markup</p>
              <p className="text-muted">Every quantity traceable</p>
            </div>
          </div>
          <div className="absolute -top-5 right-4 hidden items-center gap-3 rounded-xl bg-white p-3.5 shadow-lift sm:flex">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
              <FileSpreadsheet className="h-5 w-5" aria-hidden />
            </span>
            <div className="text-xs">
              <p className="font-semibold text-navy-900">Editable Excel Estimate</p>
              <p className="text-muted">Bid-ready by CSI division</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
