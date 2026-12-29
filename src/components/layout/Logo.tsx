import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`group flex items-center gap-3 ${className}`} aria-label="Pearson Estimating — Home">
      <span
        className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-500 shadow-lg shadow-brand-500/30"
        aria-hidden
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-navy-900" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M4 20V4h9a5 5 0 0 1 0 10H8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 20h16" strokeLinecap="round" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-extrabold tracking-wide text-white">PEARSON</span>
        <span className="font-display text-[11px] font-bold tracking-[0.32em] text-brand-400">ESTIMATING</span>
      </span>
    </Link>
  );
}
