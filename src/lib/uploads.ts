import "server-only";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

function extFor(mime: string): string {
  switch (mime) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    default:
      return "jpg";
  }
}

/** Uloží nahraný soubor do public/uploads a vrátí veřejnou cestu (např. /uploads/xxx.jpg). */
export async function saveUploadedFile(file: File): Promise<string | null> {
  if (!file || file.size === 0) return null;
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error(`Nepodporovaný typ souboru: ${file.type || "neznámý"}`);
  }
  const MAX_BYTES = 100 * 1024 * 1024; // 100 MB
  if (file.size > MAX_BYTES) {
    throw new Error("Soubor je příliš velký (max 100 MB).");
  }
  mkdirSync(UPLOAD_DIR, { recursive: true });
  const filename = `${randomUUID()}.${extFor(file.type)}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  writeFileSync(path.join(UPLOAD_DIR, filename), bytes);
  return `/uploads/${filename}`;
}

/** Zpracuje víc souborů najednou, přeskočí prázdné vstupy. */
export async function saveUploadedFiles(files: File[]): Promise<string[]> {
  const results: string[] = [];
  for (const file of files) {
    const saved = await saveUploadedFile(file);
    if (saved) results.push(saved);
  }
  return results;
}

/** Smaže nahraný soubor z public/uploads podle jeho veřejné cesty (např. /uploads/xxx.jpg). */
export function deleteUploadedFile(publicPath: string | null | undefined): void {
  if (!publicPath || !publicPath.startsWith("/uploads/")) return;
  const filename = path.basename(publicPath);
  const filePath = path.join(UPLOAD_DIR, filename);
  // Jistota, že nesmažeme nic mimo upload adresář (path traversal).
  if (path.dirname(filePath) !== UPLOAD_DIR) return;
  try {
    if (existsSync(filePath)) unlinkSync(filePath);
  } catch {
    // soubor už neexistuje / nejde smazat — ignorovat
  }
}

/** Smaže víc nahraných souborů najednou. */
export function deleteUploadedFiles(publicPaths: (string | null | undefined)[]): void {
  for (const p of publicPaths) deleteUploadedFile(p);
}
