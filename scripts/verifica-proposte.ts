/**
 * Proposte del mese: la birra solo a Natale, il prezzo resta nascosto, la neve è stabile.
 * Esecuzione: npx tsx scripts/verifica-proposte.ts
 */
import assert from "node:assert/strict";
import { novita, prezzoInPagina, proposteVisibili } from "../data/novita";
import { isSlotId, slotById } from "../data/foto-slot";
import { fiocchiProposta, neveProposta } from "../lib/neve-proposta";

const birra = novita.find((voce) => voce.id === "birra-renna-ciuca");
assert.ok(birra, "la birra è nella stessa lista delle carni");
assert.equal(novita[novita.length - 1]?.id, "birra-renna-ciuca", "è l'ultima, dopo le carni");
assert.equal(birra?.nome, "La Renna Ciuca");
assert.equal(birra?.etichetta, "è arrivata la birra di Natale");
assert.equal(birra?.badge, "Birra di Natale");
assert.equal(birra?.slot, "32");

const nomi = (fase: "natale" | "inverno" | null) => proposteVisibili(fase).map((voce) => voce.id);
assert.equal(nomi("natale").includes("birra-renna-ciuca"), true);
assert.equal(nomi("inverno").includes("birra-renna-ciuca"), false, "solo inverno: niente birra");
assert.equal(nomi(null).includes("birra-renna-ciuca"), false, "autunno: niente birra");
assert.deepEqual(
  nomi(null),
  ["picanha", "bavetta", "pulled-pork", "costata"],
  "le carni restano, nello stesso ordine",
);

assert.equal(prezzoInPagina(birra!, false), "", "il prezzo non esce se le altre card non lo mostrano");
assert.equal(prezzoInPagina(birra!, true), "18");
assert.equal(prezzoInPagina(novita[0], false), "");

assert.equal(isSlotId("32"), true);
assert.equal(slotById("32").formato, "3:4");
assert.equal(slotById("32").vuoto, "inchiostro");
assert.equal(slotById("32").fallbackAlt, "Bottiglia della birra di Natale La Renna Ciuca, Birrificio Du Lac");

const prima = neveProposta("picanha");
assert.equal(prima.corpo, neveProposta("picanha").corpo, "lo stesso id dà lo stesso profilo");
assert.notEqual(prima.corpo, neveProposta("bavetta").corpo, "ogni card ha un profilo diverso");
assert.match(prima.corpo, /^M0 8/);
assert.match(prima.corpo, /Z$/);
assert.equal(fiocchiProposta("costata").length, 2);
assert.deepEqual(fiocchiProposta("costata"), fiocchiProposta("costata"));

console.log("Proposte di dicembre: ok");
