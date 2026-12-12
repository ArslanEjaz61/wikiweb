import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { PageHeader, PageSkeleton } from "@/components/admin/ui";
import { PortfolioForm } from "../PortfolioForm";

export const metadata = { title: "Add Portfolio Project" };

async function NewProject() {
  await requireAdmin();
  return (
    <>
      <PageHeader
        back={
          <Link href="/admin/portfolio" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-navy-900">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Portfolio
          </Link>
        }
        title="Add portfolio project"
        description="Upload a sample PDF markup and Excel estimate to showcase on the website."
      />
      <PortfolioForm />
    </>
  );
}

export default function NewProjectPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewProject />
    </Suspense>
  );
}
