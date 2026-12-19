/** Nahrané fotky (z R2) nejdou přes optimalizaci obrázků — ta na Cloudflare čte jen statické soubory. */
export function isUpload(src: string | null | undefined): boolean {
  return !!src && src.startsWith("/uploads/");
}
