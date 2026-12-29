import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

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
  themeColor: "#0a2c52",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
