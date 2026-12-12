import path from "node:path";
import { getAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { fileResponse, readPrivateFile } from "@/lib/storage";
import { UPLOAD_DIR } from "@/lib/uploads";

/** Admin-only download of a plan file a customer uploaded with a quote request. */
export async function GET(_req: Request, ctx: RouteContext<"/admin/files/quote/[fileId]">) {
  if (!(await getAdmin())) return new Response("Unauthorized", { status: 401 });

  const { fileId } = await ctx.params;
  if (!/^\d{1,18}$/.test(fileId)) return new Response("Not found", { status: 404 });

  const rows = await getDb()<{ quote_id: string; original_name: string; stored_name: string }[]>`
    select quote_id, original_name, stored_name from quote_files where id = ${fileId}
  `;
  const row = rows[0];
  if (!row) return new Response("Not found", { status: 404 });

  const file = await readPrivateFile(path.join(UPLOAD_DIR, row.quote_id), row.stored_name);
  if (!file) return new Response("File is missing from storage", { status: 404 });

  return fileResponse(file.data, row.original_name);
}
