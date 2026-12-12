import Link from "next/link";
import { Download, FileSpreadsheet, FileText, Send } from "lucide-react";
import type { PortfolioItem } from "@/content/site";
import { getPublicPortfolio } from "@/lib/content";
import { Container, SectionHeading } from "@/components/ui";

function PortfolioCard({ item }: { item: PortfolioItem }) {
  const isPdf = item.kind === "PDF";
  const Icon = isPdf ? FileText : FileSpreadsheet;
  const href = item.file ?? `/contact?sample=${encodeURIComponent(item.title)}#quote`;

  return (
    <article className="group relative flex flex-col rounded-2xl border border-brand-100 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <span className={`absolute inset-y-6 left-0 w-1 rounded-r ${isPdf ? "bg-red-500" : "bg-emerald-500"}`} aria-hidden />
      <div className="flex items-start justify-between gap-4">
        <span
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${
            isPdf ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"
          }`}
        >
          <Icon className="h-6 w-6" aria-hidden />
        </span>
        <span
          className={`rounded-md px-2 py-1 text-[11px] font-bold tracking-wider ${
            isPdf ? "bg-red-600 text-white" : "bg-emerald-600 text-white"
          }`}
        >
          {item.kind}
        </span>
      </div>

      <h3 className="mt-5 font-display text-base font-bold leading-snug text-navy-900">{item.title}</h3>
      <dl className="mt-4 space-y-1.5 text-sm">
        <div>
          <dt className="inline font-semibold text-navy-900">Project: </dt>
          <dd className="inline text-muted">{item.project}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-navy-900">Trade Scope: </dt>
          <dd className="inline text-muted">{item.scope}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-navy-900">Deliverable: </dt>
          <dd className="inline text-muted">{item.deliverable}</dd>
        </div>
      </dl>

      <div className="mt-auto pt-6">
        {item.file ? (
          <a
            href={href}
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-navy-900"
          >
            <Download className="h-4 w-4" aria-hidden /> Download {item.kind}
            <span className="sr-only"> — {item.title}</span>
          </a>
        ) : (
          <Link href={href} className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-navy-900">
            <Send className="h-4 w-4" aria-hidden /> Request this sample
            <span className="sr-only"> — {item.title}</span>
          </Link>
        )}
      </div>
    </article>
  );
}

export async function Portfolio({ limit }: { limit?: number }) {
  const all = await getPublicPortfolio();
  const items = limit ? all.slice(0, limit) : all;
  return (
    <section className="py-20 sm:py-24" aria-labelledby="portfolio-title">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="portfolio-title"
            eyebrow="Real deliverables"
            title="Project Portfolio & Sample Estimates"
            intro="Every portfolio project includes two downloadable files: a Color-Coded PDF Markup Drawing and its matching Excel Estimate Spreadsheet."
          />
          {limit && (
            <Link href="/portfolio" className="shrink-0 text-sm font-semibold text-brand-600 hover:text-navy-900">
              View full portfolio →
            </Link>
          )}
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <PortfolioCard key={item.file ?? item.title} item={item} />
          ))}
        </div>
      </Container>
    </section>
  );
}
