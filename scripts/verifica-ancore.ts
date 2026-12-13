/**
 * Le vecchie ancore della home (QR code, Instagram) portano alle pagine nuove.
 * Esecuzione: npx tsx scripts/verifica-ancore.ts
 */
import assert from "node:assert/strict";
import vm from "node:vm";
import { ANCORE_VECCHIE, destinazioneAncora, scriptAncoreVecchie } from "../lib/navigazione";

const vai = (hash: string, natale = true) => destinazioneAncora(hash, ANCORE_VECCHIE, natale);

assert.equal(vai("#menu"), "/menu");
assert.equal(vai("#novita"), "/menu#novita");
assert.equal(vai("#pranzo"), "/pranzo");
assert.equal(vai("#eventi"), "/eventi");
assert.equal(vai("#prossimamente"), "/eventi");
assert.equal(vai("#info"), "/contatti");
assert.equal(vai("#orari-feste"), "/contatti#orari-feste");
assert.equal(vai("#natale"), "/cene-di-natale");
assert.equal(vai("#natale", false), "/eventi", "a Natale spento si va sugli eventi");
assert.equal(vai("#format-nonna"), "/eventi#format-nonna");
assert.equal(vai("menu"), "/menu", "anche senza cancelletto");

assert.equal(vai(""), null);
assert.equal(vai("#"), null);
assert.equal(vai("#top"), null, "le ancore della pagina nuova restano");
assert.equal(vai("#constructor"), null, "niente proprietà ereditate");
assert.equal(vai("#%E0%A4%A"), null, "hash rotto");

/** Lo script inline della home, eseguito come nel browser. */
function eseguiScript(hash: string, natale: boolean): string | null {
  let sostituito: string | null = null;
  const location = { hash, replace: (url: string) => (sostituito = url) };
  vm.runInNewContext(scriptAncoreVecchie(natale), { location, addEventListener: () => undefined });
  return sostituito;
}

assert.equal(eseguiScript("#menu", true), "/menu");
assert.equal(eseguiScript("#pranzo", true), "/pranzo");
assert.equal(eseguiScript("#novita", true), "/menu#novita");
assert.equal(eseguiScript("#natale", false), "/eventi");
assert.equal(eseguiScript("#natale", true), "/cene-di-natale");
assert.equal(eseguiScript("", true), null);
assert.equal(eseguiScript("#top", true), null);

console.log("Vecchie ancore: ok");
