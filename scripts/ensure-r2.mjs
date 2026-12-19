// Založí R2 bucket pro nahrané fotky, pokud ještě neexistuje.
// Wrangler při deployi bucket se zadaným názvem sám nevytvoří, jen hlásí
// "R2 bucket ... not found". Běží jen v Cloudflare Workers Builds (WORKERS_CI),
// lokální `npm run build` na tvůj účet nesahá. Chyba tady build nezastaví.
import { spawnSync } from "node:child_process";

const BUCKET = "mvploty-uploads";

if (!process.env.WORKERS_CI) {
  console.log(`ensure-r2: mimo Cloudflare build, přeskakuji (${BUCKET}).`);
  process.exit(0);
}

const wrangler = (...args) =>
  spawnSync("npx", ["wrangler", ...args], { encoding: "utf8", env: process.env });

const info = wrangler("r2", "bucket", "info", BUCKET);
if (info.status === 0) {
  console.log(`ensure-r2: bucket ${BUCKET} existuje.`);
  process.exit(0);
}

console.log(`ensure-r2: bucket ${BUCKET} nenalezen, zakládám...`);
const create = wrangler("r2", "bucket", "create", BUCKET);
process.stdout.write(create.stdout ?? "");
process.stderr.write(create.stderr ?? "");
if (create.status === 0) {
  console.log(`ensure-r2: bucket ${BUCKET} založen.`);
} else {
  console.warn(
    `ensure-r2: bucket se nepodařilo založit. Založ ho ručně v Cloudflare dashboardu ` +
      `(R2 → Create bucket → ${BUCKET}); pokud R2 na účtu ještě není zapnuté, nejdřív ho aktivuj.`
  );
}
