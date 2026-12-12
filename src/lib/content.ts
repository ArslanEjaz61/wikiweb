import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { portfolio as fallbackPortfolio, stats as fallbackStats, type PortfolioItem } from "@/content/site";
import { getDb } from "./db";

export const PORTFOLIO_TAG = "portfolio";
export const SETTINGS_TAG = "settings";

export type StatItem = { value: string; label: string };

type PortfolioRow = {
  id: string;
  title: string;
  project: string;
  trade_scope: string;
  pdf_deliverable: string;
  xlsx_deliverable: string;
  pdf_file: string | null;
  xlsx_file: string | null;
};

/**
 * Published portfolio projects as public cards (one PDF card + one Excel card per project).
 * Falls back to the built-in sample list when the database is empty or unreachable.
 */
export async function getPublicPortfolio(): Promise<PortfolioItem[]> {
  "use cache";
  cacheTag(PORTFOLIO_TAG);
  cacheLife("hours");

  try {
    const rows = await getDb()<PortfolioRow[]>`
      select id, title, project, trade_scope, pdf_deliverable, xlsx_deliverable, pdf_file, xlsx_file
      from portfolio_projects
      where published = true
      order by sort_order asc, created_at desc
      limit 60
    `;
    if (rows.length === 0) return [...fallbackPortfolio];

    return rows.flatMap((r) => {
      const items: PortfolioItem[] = [];
      if (r.pdf_file) {
        items.push({
          title: `${r.title} — PDF Markup`,
          kind: "PDF",
          project: r.project,
          scope: r.trade_scope,
          deliverable: r.pdf_deliverable,
          file: `/files/portfolio/${r.id}/pdf`,
        });
      }
      if (r.xlsx_file) {
        items.push({
          title: `${r.title} — Excel Estimate`,
          kind: "XLSX",
          project: r.project,
          scope: r.trade_scope,
          deliverable: r.xlsx_deliverable,
          file: `/files/portfolio/${r.id}/xlsx`,
        });
      }
      return items;
    });
  } catch (err) {
    console.error("[content] portfolio unavailable, using built-in samples:", err instanceof Error ? err.message : err);
    return [...fallbackPortfolio];
  }
}

const defaultStats: StatItem[] = fallbackStats.map((s) => ({ value: s.value, label: s.label }));

export function parseStats(value: unknown): StatItem[] | null {
  if (!Array.isArray(value) || value.length !== 4) return null;
  const ok = value.every(
    (s) => s && typeof s.value === "string" && typeof s.label === "string" && s.value.length <= 20 && s.label.length <= 40,
  );
  return ok ? (value as StatItem[]) : null;
}

/** Homepage statistics, editable from Admin → Site Settings. */
export async function getStats(): Promise<StatItem[]> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("hours");

  try {
    const rows = await getDb()<{ value: unknown }[]>`select value from site_settings where key = 'stats'`;
    return parseStats(rows[0]?.value) ?? defaultStats;
  } catch {
    return defaultStats;
  }
}
