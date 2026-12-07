import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { site } from "@/content/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Pearson Estimating | Florida & Nationwide Construction Estimating Services",
    template: "%s | Pearson Estimating",
  },
  description:
    "Audit-verified construction takeoffs and cost estimates for commercial & residential contractors. Color-coded PDF markups and itemized Excel estimates priced to your ZIP code — all 16 CSI divisions, all 50 states.",
  keywords: [
    "construction estimating",
    "quantity takeoff",
    "cost estimating Florida",
    "bid estimating services",
    "PlanSwift takeoff",
    "Bluebeam takeoff",
  ],
  openGraph: {
    type: "website",
    siteName: site.name,
    images: [{ url: "/images/hero-office.jpg", width: 1408, height: 768 }],
  },
};

export const viewport: Viewport = {
  themeColor: "#072a36",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  url: site.url,
  telephone: site.phone,
  email: site.email,
  areaServed: "US",
  address: { "@type": "PostalAddress", addressRegion: "FL", addressCountry: "US" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-navy-900"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
