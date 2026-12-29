import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "dark" | "outline" | "outline-light" | "ghost-light";

const variants: Record<Variant, string> = {
  primary: "bg-brand-500 text-navy-900 hover:bg-brand-400 shadow-sm shadow-brand-500/30",
  dark: "bg-navy-900 text-white hover:bg-navy-800",
  outline: "border border-navy-900/20 bg-white text-navy-900 hover:border-navy-900 hover:bg-brand-50",
  "outline-light": "border border-white/30 text-white hover:bg-white/10 hover:border-white/60",
  "ghost-light": "bg-white/10 text-white hover:bg-white/20 backdrop-blur",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-colors duration-200 disabled:pointer-events-none disabled:opacity-60";

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function Container({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  tone = "light",
  id,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  id?: string;
}) {
  const centered = align === "center";
  const dark = tone === "dark";
  return (
    <div className={`max-w-3xl ${centered ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <p
          className={`mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] ${
            dark ? "text-brand-400" : "text-brand-600"
          }`}
        >
          <span className="h-px w-6 bg-current" aria-hidden />
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={`font-display text-3xl font-bold tracking-normal sm:text-4xl ${dark ? "text-white" : "text-navy-900"}`}
      >
        {title}
      </h2>
      {intro && (
        <p className={`mt-4 text-base leading-relaxed sm:text-lg ${dark ? "text-white/70" : "text-muted"}`}>{intro}</p>
      )}
    </div>
  );
}

export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <section className="relative overflow-hidden bg-navy-900">
      <div className="bg-blueprint absolute inset-0" aria-hidden />
      <div
        className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl"
        aria-hidden
      />
      <Container className="relative py-16 sm:py-20">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-brand-400">{eyebrow}</p>
        <h1 className="max-w-3xl font-display text-4xl font-bold tracking-normal text-white sm:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{intro}</p>
      </Container>
    </section>
  );
}
