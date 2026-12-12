import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPortfolioProject } from "@/lib/admin-data";
import { PageHeader, PageSkeleton } from "@/components/admin/ui";
import { PortfolioForm } from "../PortfolioForm";

export const metadata = { title: "Edit Portfolio Project" };

async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getPortfolioProject(id);
  if (!project) notFound();
  return (
    <>
      <PageHeader
        back={
          <Link href="/admin/portfolio" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-navy-900">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Portfolio
          </Link>
        }
        title={project.title}
        description="Update details or replace the sample files."
      />
      <PortfolioForm project={project} />
    </>
  );
}

export default function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditProject params={params} />
    </Suspense>
  );
}
