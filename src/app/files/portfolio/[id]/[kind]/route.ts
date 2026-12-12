import { getDb } from "@/lib/db";
import { extOf, fileResponse, PORTFOLIO_DIR, readPrivateFile } from "@/lib/storage";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Public download of a published portfolio sample (PDF markup or Excel estimate). */
export async function GET(_req: Request, ctx: RouteContext<"/files/portfolio/[id]/[kind]">) {
  const { id, kind } = await ctx.params;
  if (!UUID.test(id) || (kind !== "pdf" && kind !== "xlsx")) return new Response("Not found", { status: 404 });

  const rows = await getDb()<{ title: string; pdf_file: string | null; xlsx_file: string | null }[]>`
    select title, pdf_file, xlsx_file from portfolio_projects where id = ${id} and published = true
  `;
  const row = rows[0];
  const stored = kind === "pdf" ? row?.pdf_file : row?.xlsx_file;
  if (!row || !stored) return new Response("Not found", { status: 404 });

  const file = await readPrivateFile(PORTFOLIO_DIR, stored);
  if (!file) return new Response("Not found", { status: 404 });

  const safeTitle = row.title.replace(/[^\w\s.-]/g, "").trim().slice(0, 80) || "sample";
  const suffix = kind === "pdf" ? "PDF Markup" : "Excel Estimate";
  return fileResponse(file.data, `Pearson Estimating - ${safeTitle} - ${suffix}${extOf(stored)}`, kind === "pdf");
}
