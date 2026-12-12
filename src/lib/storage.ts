import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";

/** Root for all private files (outside /public). Override with STORAGE_DIR on the server. */
export const STORAGE_DIR = path.resolve(
  /*turbopackIgnore: true*/ process.env.STORAGE_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "storage"),
);
export const PORTFOLIO_DIR = path.join(STORAGE_DIR, "portfolio");

export const PORTFOLIO_MAX_BYTES = 25 * 1024 * 1024;

export type PortfolioKind = "pdf" | "xlsx";

const startsWith = (buf: Uint8Array, sig: number[]) => sig.every((b, i) => buf[i] === b);

const KIND_RULES: Record<PortfolioKind, { exts: string[]; check: (head: Uint8Array) => boolean; label: string }> = {
  pdf: { exts: [".pdf"], check: (h) => startsWith(h, [0x25, 0x50, 0x44, 0x46]), label: "PDF" },
  xlsx: {
    exts: [".xlsx", ".xls", ".xlsm"],
    // .xlsx/.xlsm are ZIP containers ("PK"); legacy .xls is an OLE2 file.
    check: (h) => startsWith(h, [0x50, 0x4b]) || startsWith(h, [0xd0, 0xcf, 0x11, 0xe0]),
    label: "Excel",
  },
};

export const extOf = (name: string) => name.toLowerCase().match(/\.[a-z0-9]+$/)?.[0] ?? "";

/** Validates and writes a portfolio file. Returns the stored file name, or an error message. */
export async function savePortfolioFile(
  file: File,
  kind: PortfolioKind,
): Promise<{ ok: true; storedName: string } | { ok: false; error: string }> {
  const rule = KIND_RULES[kind];
  const ext = extOf(file.name);
  if (!rule.exts.includes(ext)) return { ok: false, error: `${rule.label} file must be ${rule.exts.join(" / ")}.` };
  if (file.size === 0) return { ok: false, error: `${rule.label} file is empty.` };
  if (file.size > PORTFOLIO_MAX_BYTES) return { ok: false, error: `${rule.label} file must be under 25 MB.` };

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!rule.check(bytes.subarray(0, 8))) return { ok: false, error: `That doesn't look like a valid ${rule.label} file.` };

  await mkdir(PORTFOLIO_DIR, { recursive: true });
  const storedName = `${randomUUID()}${ext}`;
  await writeFile(path.join(PORTFOLIO_DIR, storedName), bytes);
  return { ok: true, storedName };
}

/** Stored names are always `<uuid>.<ext>`; reject anything else so paths can't escape the folder. */
const SAFE_NAME = /^[0-9a-f-]{36}\.[a-z0-9]{2,5}$/;

export async function deletePortfolioFile(storedName: string | null | undefined) {
  if (!storedName || !SAFE_NAME.test(storedName)) return;
  await rm(path.join(PORTFOLIO_DIR, storedName), { force: true });
}

export async function readPrivateFile(dir: string, storedName: string) {
  if (!SAFE_NAME.test(storedName)) return null;
  const full = path.join(dir, storedName);
  try {
    const info = await stat(full);
    return { data: await readFile(full), size: info.size };
  } catch {
    return null;
  }
}

const MIME: Record<string, string> = {
  ".pdf": "application/pdf",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".xlsm": "application/vnd.ms-excel.sheet.macroEnabled.12",
  ".xls": "application/vnd.ms-excel",
  ".zip": "application/zip",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".dwg": "application/acad",
  ".dxf": "application/dxf",
};

/** Builds a download response with a safe Content-Disposition filename. */
export function fileResponse(data: Buffer, downloadName: string, inline = false) {
  const ext = extOf(downloadName);
  const ascii = downloadName.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": MIME[ext] ?? "application/octet-stream",
      "Content-Length": String(data.length),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(downloadName)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
