import { getUploadsBucket, UPLOAD_NAME_RE } from "@/lib/uploads";

// Servíruje nahrané fotky z R2 na adrese /uploads/<soubor>.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const { file } = await params;
  if (!UPLOAD_NAME_RE.test(file)) {
    return new Response("Not found", { status: 404 });
  }

  const bucket = await getUploadsBucket();
  const object = await bucket.get(file, { onlyIf: request.headers });
  if (!object) {
    return new Response("Not found", { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  headers.set("x-content-type-options", "nosniff");

  // Podmíněný požadavek (If-None-Match) — R2 vrátí objekt bez těla.
  if (!("body" in object) || !object.body) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(object.body, { headers });
}
