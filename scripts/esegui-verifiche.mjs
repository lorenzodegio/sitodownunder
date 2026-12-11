/**
 * npm test: lancia gli scripts/verifica-*.ts uno dopo l'altro con tsx.
 * Si ferma al primo che fallisce e esce con errore.
 */
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const cartella = path.dirname(fileURLToPath(import.meta.url));
const tsx = createRequire(import.meta.url).resolve("tsx/cli");
const verifiche = readdirSync(cartella)
  .filter((nome) => /^verifica-.+\.ts$/.test(nome))
  .sort();

for (const nome of verifiche) {
  process.stdout.write(`→ ${nome}\n`);
  const esito = spawnSync(process.execPath, [tsx, path.join(cartella, nome)], { stdio: "inherit" });
  if (esito.status !== 0) {
    process.stderr.write(`✗ ${nome} non passa\n`);
    process.exit(esito.status ?? 1);
  }
}
process.stdout.write(`✓ ${verifiche.length} verifiche passate\n`);
