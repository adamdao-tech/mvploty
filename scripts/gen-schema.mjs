// Vygeneruje src/lib/schema.generated.ts z migrations/*.sql, aby si web
// při prvním požadavku dokázal databázi založit sám (viz ensureSchema v db.ts).
import fs from "node:fs";
import path from "node:path";

const dir = "migrations";
const statements = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .flatMap((f) =>
    fs
      .readFileSync(path.join(dir, f), "utf8")
      .split("\n")
      .filter((l) => !l.trim().startsWith("--"))
      .join("\n")
      .split(/;\s*\n/)
      .map((s) => s.trim().replace(/;$/, ""))
      .filter(Boolean)
  );

fs.writeFileSync(
  "src/lib/schema.generated.ts",
  "// VYGENEROVÁNO scripts/gen-schema.mjs z migrations/*.sql — needitovat ručně.\n" +
    `export const SCHEMA_STATEMENTS: string[] = ${JSON.stringify(statements, null, 2)};\n`
);
console.log(`schema.generated.ts: ${statements.length} příkazů`);
