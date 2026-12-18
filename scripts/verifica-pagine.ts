/**
 * Pagina e voce «Natale» in navbar e nel menu da smartphone: accese fino al 6 gennaio 2027, poi spente.
 * Esecuzione: npx tsx scripts/verifica-pagine.ts
 */
import assert from "node:assert/strict";
import { carteDelGiorno } from "../data/oggi";
import { nataleAttivo } from "../lib/natale";
import { paginaAttiva, pagineNav, vociMobile } from "../lib/navigazione";

const env = process.env;
const originale = { VERCEL_ENV: env.VERCEL_ENV, NATALE_ATTIVO: env.NATALE_ATTIVO };

const prima = new Date("2027-01-06T20:00:00+01:00");
const dopo = new Date("2027-01-07T09:00:00+01:00");
const etichette = (natale: boolean) => pagineNav(natale).map((pagina) => pagina.label);

try {
  env.VERCEL_ENV = "production";
  env.NATALE_ATTIVO = "1";

  assert.equal(nataleAttivo(prima), true, "6 gennaio: pagina accesa");
  assert.equal(nataleAttivo(dopo), false, "7 gennaio: pagina spenta");

  assert.deepEqual(etichette(nataleAttivo(prima)), ["Home", "Menù", "Pranzo", "Eventi", "Natale", "Info e orari", "Contatti"]);
  assert.deepEqual(etichette(nataleAttivo(dopo)), ["Home", "Menù", "Pranzo", "Eventi", "Info e orari", "Contatti"]);

  assert.deepEqual(
    vociMobile(nataleAttivo(prima)).map((voce) => voce.label),
    ["Pranzo del giorno", "Menù", "Eventi e aperitivi", "Natale", "Info e orari", "Contatti"],
  );
  assert.ok(!vociMobile(nataleAttivo(dopo)).some((voce) => voce.href === "/cene-di-natale"), "niente Natale dopo il 6");
  assert.equal(vociMobile(false).find((voce) => voce.label === "Menù")?.href, "/menu", "dal menu si va alla pagina, niente download");
  assert.ok(vociMobile(true).every((voce) => !voce.nota && !voce.scarica && !voce.evidenza), "voci senza note né evidenze");

  assert.ok(carteDelGiorno(new Date("2026-12-15T10:00:00+01:00")).some((carta) => carta.natale), "a dicembre c'è la card di Natale");
  assert.ok(!carteDelGiorno(dopo).some((carta) => carta.natale), "dopo il 6 gennaio la card di Natale sparisce");
  assert.equal(carteDelGiorno(new Date("2026-12-15T10:00:00+01:00"))[0].href, "/pranzo");

  env.NATALE_ATTIVO = "";
  assert.equal(nataleAttivo(prima), false, "in produzione senza NATALE_ATTIVO resta spenta");

  assert.equal(paginaAttiva("/", "/"), true);
  assert.equal(paginaAttiva("/menu", "/"), false);
  assert.equal(paginaAttiva("/menu", "/menu"), true);
  assert.equal(paginaAttiva("/menu/pdf", "/menu"), true);
  assert.equal(paginaAttiva("/menuzzo", "/menu"), false);

  console.log("Pagine e Natale in navbar: ok");
} finally {
  if (originale.VERCEL_ENV === undefined) delete env.VERCEL_ENV;
  else env.VERCEL_ENV = originale.VERCEL_ENV;
  if (originale.NATALE_ATTIVO === undefined) delete env.NATALE_ATTIVO;
  else env.NATALE_ATTIVO = originale.NATALE_ATTIVO;
}
