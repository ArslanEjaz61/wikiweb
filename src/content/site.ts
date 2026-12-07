/**
 * All site copy lives here so text, numbers and contact details can be
 * changed without touching components.
 */

export const site = {
  name: "Pearson Estimating",
  tagline: "Florida & Nationwide U.S. Construction Estimating",
  location: "Florida, United States",
  locationNote: "Nationwide U.S. Pre-Construction Estimating",
  phone: "+92 311 4944211",
  phoneHref: "tel:+923114944211",
  whatsappHref: "https://wa.me/923114944211",
  email: "ceo@pearsonestimating.com",
  hrEmail: "hr@pearsonestimating.com",
  url: "https://pearsonestimating.com",
} as const;

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Our Services" },
  { href: "/trades", label: "Our Trades" },
  { href: "/pricing", label: "Pricing Plans" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/contact", label: "Contact Us" },
  { href: "/about", label: "About Us" },
] as const;

// TODO(owner): replace placeholder figures with real company numbers.
export const stats = [
  { icon: "projects", value: "0,000+", label: "Projects Handover" },
  { icon: "estimators", value: "00+", label: "Full-Time Estimators" },
  { icon: "volume", value: "$0.0M+", label: "Bid Volume Estimated" },
  { icon: "states", value: "50", label: "U.S. States Covered" },
] as const;

export const processSteps = [
  {
    title: "Submit Blueprints",
    body: "Upload PDF architectural, structural, or MEP drawings along with your required trade scope and bid deadline.",
  },
  {
    title: "Receive Fast Quote",
    body: "Our senior estimator reviews the plan set and sends a fixed-fee quote and turnaround schedule within minutes.",
  },
  {
    title: "Digital Takeoff",
    body: "Quantities are measured in Bluebeam & PlanSwift and priced using ZIP-code-indexed labor and material rates.",
  },
  {
    title: "Final Audit & Delivery",
    body: "Receive your Color-Coded PDF Markup drawings and editable Excel cost spreadsheet ready for bid submission.",
  },
] as const;

export const tradeGroups = [
  {
    title: "Structural & Exterior Trades",
    items: [
      { division: "Division 03", name: "Concrete, Formwork & Rebar" },
      { division: "Division 04", name: "CMU Block, Brick & Stone Masonry" },
      { division: "Division 05", name: "Structural Steel & Misc. Metals" },
      { division: "Division 06", name: "Lumber Framing, Trusses & Millwork" },
      { division: "Division 07", name: "Roofing, Waterproofing & Insulation" },
    ],
  },
  {
    title: "Interior & Finish Trades",
    items: [
      { division: "Division 08", name: "Doors, Frames, Storefronts & Glazing" },
      { division: "Division 09", name: "Metal Studs, Drywall & Ceilings" },
      { division: "Division 09", name: "Tile, Wood, Carpet & Epoxy Flooring" },
      { division: "Division 09", name: "Stucco, EIFS & Interior/Exterior Paint" },
      { division: "Division 10–12", name: "Specialties, Equipment & Casework" },
    ],
  },
  {
    title: "Sitework & MEP Systems",
    items: [
      { division: "Division 02 / 31–33", name: "Excavation, Grading & Paving" },
      { division: "Division 21", name: "Fire Suppression & Sprinkler Systems" },
      { division: "Division 22", name: "Commercial & Residential Plumbing" },
      { division: "Division 23", name: "HVAC Ductwork, Piping & Controls" },
      { division: "Division 26", name: "Electrical Power, Lighting & Switchgear" },
    ],
  },
] as const;

export type PricingPlan = {
  id: string;
  name: string;
  eyebrow: string;
  price: string;
  priceNote: string;
  intro: string;
  features: readonly string[];
  featured?: boolean;
};

export const pricingPlans: readonly PricingPlan[] = [
  {
    id: "single-trade",
    name: "Single Trade Pricing",
    eyebrow: "Starting From",
    price: "$130",
    priceNote: "Specific Trade",
    intro: "We charge less (within $100) for small projects that require a few hours to get estimated.",
    features: [
      "Turnaround Time 24 to 48 Hrs",
      "Any Trade or Any Kind of Project",
      "Free Quote Within 5 to 10 Minutes",
      "Free Consultation",
      "Immediate and Unlimited Revisions",
      "24/7 Email Support",
      "Live Chat and Call Support",
      "No Hidden Charges",
      "Refund Policy (Risk Free)",
    ],
  },
  {
    id: "monthly",
    name: "Monthly Packages",
    eyebrow: "Starting From",
    price: "$2000",
    priceNote: "Per Month",
    intro: "Terms and Conditions apply:",
    featured: true,
    features: [
      "12 Projects Included Monthly",
      "Bid Filing and Consultation",
      "Material Takeoffs and Cost Management",
      "Turnaround Time 24 to 48 Hrs",
      "Any Trade or Any Kind of Project",
      "Free Quote Within 5 to 10 Minutes",
      "Free Consultation",
      "Immediate and Unlimited Revisions",
      "24/7 Email Support",
      "Live Chat and Call Support",
    ],
  },
  {
    id: "urgent",
    name: "Urgent Estimate Within Hour",
    eyebrow: "Express Rush Turnaround",
    price: "Call For Price",
    priceNote: "",
    intro: "Priority same-hour emergency takeoff desk for tight bid deadlines:",
    features: [
      "Turnaround Within 1 Hour",
      "Dedicated Senior Estimator",
      "Color-Coded PDF Markup Included",
      "Editable Excel Cost Sheet",
      "Immediate Bid-Day Revisions",
      "Direct Phone & WhatsApp Line",
      "Commercial & Residential Scopes",
      "Local ZIP-Code Pricing",
      "24/7 Rush Desk Availability",
    ],
  },
];

export const brands = [
  { mark: "M", name: "McDonald's", scope: "QSR & Drive-Thru Build-Outs" },
  { mark: "★", name: "Starbucks", scope: "Retail & Cafe Fit-Outs" },
  { mark: "Ω", name: "lululemon", scope: "Flagship Store Interiors" },
  { mark: "DD", name: "Dunkin' Donuts", scope: "Commercial Pad Sites" },
  { mark: "◉", name: "Target", scope: "Big-Box & Remodel Scopes" },
  { mark: "▣", name: "The Home Depot", scope: "Warehouse & Sitework" },
] as const;

export type PortfolioItem = {
  title: string;
  kind: "PDF" | "XLSX";
  project: string;
  scope: string;
  deliverable: string;
  /** Path under /public, e.g. "/samples/commercial-foundation.pdf". Leave empty until the file exists. */
  file?: string;
};

// TODO(owner): put the real sample files in public/samples/ and set `file` on each item.
export const portfolio: readonly PortfolioItem[] = [
  {
    title: "Commercial Concrete Foundation — PDF Markup",
    kind: "PDF",
    project: "Commercial Retail Plaza (FL)",
    scope: "Concrete Footings, Slab & Rebar",
    deliverable: "Color-Coded Markup Plans",
  },
  {
    title: "Commercial Concrete Foundation — Excel Estimate",
    kind: "XLSX",
    project: "Commercial Retail Plaza (FL)",
    scope: "Concrete Footings, Slab & Rebar",
    deliverable: "Itemized Cost & Quantity Sheet",
  },
  {
    title: "Custom Residential Slab & Walls — PDF Markup",
    kind: "PDF",
    project: "Single-Family Residence (FL)",
    scope: "Concrete Slab, Tie Beams & CMU",
    deliverable: "Annotated Takeoff Blueprints",
  },
  {
    title: "Custom Residential Slab & Walls — Excel Estimate",
    kind: "XLSX",
    project: "Single-Family Residence (FL)",
    scope: "Concrete Slab, Tie Beams & CMU",
    deliverable: "Complete Material & Labor Estimate",
  },
  {
    title: "Quick-Service Restaurant Concrete & Site — PDF Markup",
    kind: "PDF",
    project: "National QSR Drive-Thru Pad (FL)",
    scope: "Concrete Paving, Curbs & Foundation",
    deliverable: "Color-Coded Site & Slab Markup",
  },
  {
    title: "Quick-Service Restaurant Concrete & Site — Excel Estimate",
    kind: "XLSX",
    project: "National QSR Drive-Thru Pad (FL)",
    scope: "Concrete Paving, Curbs & Foundation",
    deliverable: "CSI Division Cost & Labor Workbook",
  },
];

export const services = [
  {
    title: "Quantity Takeoffs",
    body: "Precise material quantities measured from your architectural, structural and MEP drawings in Bluebeam Revu and PlanSwift.",
  },
  {
    title: "Itemized Cost Estimates",
    body: "Editable Excel workbooks with labor, material and equipment costs organized by CSI division and priced to your project ZIP code.",
  },
  {
    title: "Color-Coded PDF Markups",
    body: "Every measured item highlighted on the plan set with a matching legend, so you can audit each quantity at a glance.",
  },
  {
    title: "Bid Preparation & Consultation",
    body: "Scope review, bid filing support and estimator consultation to help subcontractors and GCs submit more competitive bids.",
  },
  {
    title: "Rush 1-Hour Estimates",
    body: "A priority emergency desk with a dedicated senior estimator for bid-day deadlines and last-minute addenda.",
  },
  {
    title: "Monthly Estimating Packages",
    body: "An outsourced estimating department for contractors with steady bid volume — 12 projects included every month.",
  },
] as const;

export const aboutFacts = [
  { title: "Software Stack", body: "Bluebeam Revu, PlanSwift, Trimble Accubid, and MS Excel" },
  { title: "Pricing Databases", body: "RSMeans, National Construction Estimator & Live Local Vendor Quotes" },
  { title: "Quality Guarantee", body: "Two-tier senior estimator audit + unlimited revisions on active bids" },
] as const;
