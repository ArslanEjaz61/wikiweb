export const QUOTE_STATUSES = ["new", "reviewing", "quoted", "won", "lost", "archived"] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

export const STATUS_META: Record<QuoteStatus, { label: string; badge: string; dot: string }> = {
  new: { label: "New", badge: "bg-sky-50 text-sky-700 ring-sky-600/20", dot: "bg-sky-500" },
  reviewing: { label: "Reviewing", badge: "bg-amber-50 text-amber-700 ring-amber-600/20", dot: "bg-amber-500" },
  quoted: { label: "Quoted", badge: "bg-violet-50 text-violet-700 ring-violet-600/20", dot: "bg-violet-500" },
  won: { label: "Won", badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20", dot: "bg-emerald-500" },
  lost: { label: "Lost", badge: "bg-rose-50 text-rose-700 ring-rose-600/20", dot: "bg-rose-500" },
  archived: { label: "Archived", badge: "bg-slate-100 text-slate-600 ring-slate-500/20", dot: "bg-slate-400" },
};

export const PLAN_LABELS: Record<string, string> = {
  "single-trade": "Single Trade",
  monthly: "Monthly Package",
  urgent: "Urgent (1 hr)",
  "not-sure": "Not sure",
};

export const PORTFOLIO_CATEGORIES = ["commercial", "residential", "qsr", "industrial", "retail", "other"] as const;
export const CATEGORY_LABELS: Record<(typeof PORTFOLIO_CATEGORIES)[number], string> = {
  commercial: "Commercial",
  residential: "Residential",
  qsr: "Quick-Service Restaurant",
  industrial: "Industrial",
  retail: "Retail",
  other: "Other",
};
