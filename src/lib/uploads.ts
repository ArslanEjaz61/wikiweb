import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_RULES } from "./quote-schema";

export type StoredFile = { originalName: string; storedName: string; size: number; ext: string };

/** Uploads live outside /public so they are never directly downloadable. */
export const UPLOAD_DIR = path.resolve(
  /*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "storage", "uploads"),
);

function extOf(name: string) {
  return (name.toLowerCase().match(/\.[a-z0-9]+$/)?.[0] ?? "") as string;
}

const startsWith = (buf: Uint8Array, sig: number[]) => sig.every((b, i) => buf[i] === b);

/** Checks the file's leading bytes match its extension (extension alone is not trusted). */
function magicMatches(ext: string, head: Uint8Array): boolean {
  switch (ext) {
    case ".pdf":
      return startsWith(head, [0x25, 0x50, 0x44, 0x46]); // %PDF
    case ".zip":
      return startsWith(head, [0x50, 0x4b]); // PK
    case ".png":
      return startsWith(head, [0x89, 0x50, 0x4e, 0x47]);
    case ".jpg":
    case ".jpeg":
      return startsWith(head, [0xff, 0xd8, 0xff]);
    case ".dwg":
      return startsWith(head, [0x41, 0x43]); // "AC" (AC10xx)
    case ".dxf":
      return true; // plain-text CAD format, no reliable signature
    default:
      return false;
  }
}

export function validateFiles(files: File[]): string | null {
  if (files.length > UPLOAD_RULES.maxFiles) return `Upload up to ${UPLOAD_RULES.maxFiles} files.`;
  let total = 0;
  for (const f of files) {
    const ext = extOf(f.name);
    if (!(UPLOAD_RULES.extensions as readonly string[]).includes(ext)) {
      return `"${f.name}" is not an accepted file type (${UPLOAD_RULES.extensions.join(", ")}).`;
    }
    if (f.size === 0) return `"${f.name}" is empty.`;
    if (f.size > UPLOAD_RULES.maxFileBytes) return `"${f.name}" is larger than 25 MB.`;
    total += f.size;
  }
  if (total > UPLOAD_RULES.maxTotalBytes) return "Total upload size must be under 80 MB.";
  return null;
}

/** Writes files to disk under random names. Returns metadata; throws on invalid content. */
export async function storeFiles(quoteId: string, files: File[]): Promise<StoredFile[]> {
  if (files.length === 0) return [];
  const dir = path.join(UPLOAD_DIR, quoteId);
  await mkdir(dir, { recursive: true });

  const stored: StoredFile[] = [];
  try {
    for (const f of files) {
      const ext = extOf(f.name);
      const bytes = new Uint8Array(await f.arrayBuffer());
      if (!magicMatches(ext, bytes.subarray(0, 8))) {
        throw new InvalidUploadError(`"${f.name}" does not look like a valid ${ext} file.`);
      }
      const storedName = `${randomUUID()}${ext}`;
      await writeFile(path.join(dir, storedName), bytes);
      stored.push({
        originalName: f.name.slice(0, 255),
        storedName,
        size: f.size,
        ext,
      });
    }
  } catch (err) {
    await rm(dir, { recursive: true, force: true });
    throw err;
  }
  return stored;
}

export async function removeStoredFiles(quoteId: string) {
  await rm(path.join(UPLOAD_DIR, quoteId), { recursive: true, force: true });
}

export class InvalidUploadError extends Error {}
