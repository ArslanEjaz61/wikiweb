// Shared button classes — usable from both Server and Client Components.

export type Variant = "primary" | "secondary" | "danger" | "ghost";

const variants: Record<Variant, string> = {
  primary: "bg-brand-500 text-navy-900 hover:bg-brand-400 shadow-sm",
  secondary: "border border-slate-300 bg-white text-navy-900 hover:bg-slate-50",
  danger: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
  ghost: "text-muted hover:bg-slate-100 hover:text-navy-900",
};

export const btnCls = (variant: Variant = "primary", extra = "") =>
  `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-60 ${variants[variant]} ${extra}`;
