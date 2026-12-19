import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Nahrané fotky se ukládají do Cloudflare R2 (binding "UPLOADS" ve wrangler.jsonc)
// a web je servíruje přes route src/app/uploads/[file]/route.ts na adrese /uploads/<soubor>.

const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB na soubor

/** Platný název souboru v R2: <uuid>.<přípona> — chrání před path traversal a cizími klíči. */
export const UPLOAD_NAME_RE = /^[0-9a-f-]{36}\.(png|jpg|webp|gif)$/;

export async function getUploadsBucket(): Promise<R2Bucket> {
  const { env } = await getCloudflareContext({ async: true });
  if (!env.UPLOADS) throw new Error("Chybí R2 binding UPLOADS (wrangler.jsonc).");
  return env.UPLOADS;
}

function isFile(v: unknown): v is File {
  return typeof v === "object" && v !== null && "arrayBuffer" in v && "size" in v;
}

/** Uloží nahraný soubor do R2 a vrátí veřejnou cestu (např. /uploads/xxx.jpg). */
export async function saveUploadedFile(file: unknown): Promise<string | null> {
  if (!isFile(file) || file.size === 0) return null;
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    throw new Error(`Nepodporovaný typ souboru: ${file.type || "neznámý"}`);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Soubor je příliš velký (max 20 MB).");
  }
  const filename = `${crypto.randomUUID()}.${ext}`;
  const bucket = await getUploadsBucket();
  await bucket.put(filename, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" },
  });
  return `/uploads/${filename}`;
}

/** Zpracuje víc souborů najednou, přeskočí prázdné vstupy. */
export async function saveUploadedFiles(files: unknown[]): Promise<string[]> {
  const results: string[] = [];
  for (const file of files) {
    const saved = await saveUploadedFile(file);
    if (saved) results.push(saved);
  }
  return results;
}

/** Smaže nahraný soubor z R2 podle jeho veřejné cesty (např. /uploads/xxx.jpg). */
export async function deleteUploadedFile(publicPath: string | null | undefined): Promise<void> {
  if (!publicPath || !publicPath.startsWith("/uploads/")) return;
  const filename = publicPath.slice("/uploads/".length);
  if (!UPLOAD_NAME_RE.test(filename)) return;
  try {
    const bucket = await getUploadsBucket();
    await bucket.delete(filename);
  } catch {
    // soubor už neexistuje / nejde smazat — ignorovat
  }
}

/** Smaže víc nahraných souborů najednou. */
export async function deleteUploadedFiles(publicPaths: (string | null | undefined)[]): Promise<void> {
  await Promise.all(publicPaths.map((p) => deleteUploadedFile(p)));
}
