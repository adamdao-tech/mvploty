import type { NextConfig } from "next";
import path from "node:path";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
  experimental: {
    serverActions: {
      // Cloudflare Worker má 128 MB paměti; jednotlivý soubor je omezen na 20 MB (src/lib/uploads.ts).
      bodySizeLimit: "50mb",
    },
  },
};

export default nextConfig;

// Zpřístupní D1/R2 bindingy (getCloudflareContext) i v `next dev`.
initOpenNextCloudflareForDev();
