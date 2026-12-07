import { z } from "zod";

export const TRADE_OPTIONS = [
  "Concrete / Rebar",
  "Masonry",
  "Structural Steel",
  "Framing / Carpentry",
  "Roofing / Waterproofing",
  "Doors, Frames & Glazing",
  "Drywall & Ceilings",
  "Flooring",
  "Paint / Stucco / EIFS",
  "Sitework",
  "Fire Protection",
  "Plumbing",
  "HVAC",
  "Electrical",
  "Full Project (All Trades)",
  "Other",
] as const;

export const PLAN_OPTIONS = ["single-trade", "monthly", "urgent", "not-sure"] as const;

export const UPLOAD_RULES = {
  maxFiles: 5,
  maxFileBytes: 25 * 1024 * 1024,
  maxTotalBytes: 80 * 1024 * 1024,
  extensions: [".pdf", ".dwg", ".dxf", ".zip", ".png", ".jpg", ".jpeg"],
} as const;

const trimmed = (max: number) => z.string().trim().max(max);

export const quoteSchema = z.object({
  name: trimmed(120).min(2, "Please enter your name"),
  email: z.string().trim().max(200).email("Please enter a valid email"),
  phone: trimmed(40)
    .regex(/^[+()\d\s.-]*$/, "Phone can contain digits, spaces and + ( ) - only")
    .optional()
    .default(""),
  company: trimmed(160).optional().default(""),
  projectType: z.enum(["commercial", "residential", "industrial", "other"]).default("commercial"),
  trade: z.enum(TRADE_OPTIONS, { message: "Please choose a trade" }),
  plan: z.enum(PLAN_OPTIONS).default("not-sure"),
  zip: trimmed(10)
    .regex(/^(\d{5}(-\d{4})?)?$/, "Use a 5-digit U.S. ZIP code")
    .optional()
    .default(""),
  deadline: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Invalid date")
    .optional()
    .default(""),
  message: trimmed(4000).optional().default(""),
});

export type QuoteInput = z.infer<typeof quoteSchema>;

export type QuoteResponse =
  | { ok: true; id: string }
  | { ok: false; error: string; fieldErrors?: Partial<Record<keyof QuoteInput | "files", string>> };
