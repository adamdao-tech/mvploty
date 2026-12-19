import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default {
  ...defineCloudflareConfig({}),
  // `npm run build` spouští OpenNext build, ten volá tenhle příkaz pro samotný Next.js build.
  buildCommand: "npm run build:next",
};
