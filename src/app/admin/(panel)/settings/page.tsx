import { Suspense } from "react";
import { ExternalLink, Info } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getStats } from "@/lib/content";
import { site } from "@/content/site";
import { Card, CardHeader, PageHeader, PageSkeleton } from "@/components/admin/ui";
import { StatsForm } from "./StatsForm";

export const metadata = { title: "Site Settings" };

async function Settings() {
  await requireAdmin();
  const stats = await getStats();

  return (
    <>
      <PageHeader title="Site Settings" description="Content you can update on the live website without a developer." />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 [&>*]:min-w-0">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Homepage statistics"
            description="The four figures in the dark band under the hero (also on the About page)."
            actions={
              <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-navy-900">
                Preview <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
            }
          />
          <div className="px-6 py-5">
            <StatsForm stats={stats} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Contact details" description="Shown in the header, footer and contact page." />
          <dl className="space-y-4 px-6 py-5 text-sm">
            {[
              ["Phone / WhatsApp", site.phone],
              ["Bid & executive email", site.email],
              ["Careers email", site.hrEmail],
              ["Location", site.location],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs font-medium text-muted">{k}</dt>
                <dd className="mt-0.5 font-medium text-navy-900">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mx-6 mb-5 flex gap-2 rounded-lg bg-slate-50 p-3 text-xs text-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            Contact details are part of the site code. Ask your developer to change them.
          </p>
        </Card>
      </div>
    </>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Settings />
    </Suspense>
  );
}
