import type { FotoSection } from "@/lib/archivio-shared";

export type FormatoSlot = "4:5" | "4:3" | "3:4" | "1:1";
export type GruppoSlot = "novita" | "aperitivo" | "burger" | "pizza" | "carne" | "natale";

export type FotoSlot = {
  id: string;
  gruppo: GruppoSlot;
  sezione: FotoSection;
  prefisso: string;
  formato: FormatoSlot;
  etichetta: string;
  hint: string;
  fallbackSrc: string;
  fallbackAlt: string;
  toneLight?: boolean;
  rotate?: "n15" | "p1" | "n1" | "p15";
  /** Senza foto: murale, quaderno, oppure fondo inchiostro (niente riquadro vuoto). */
  vuoto: "murale" | "quaderno" | "inchiostro";
};

export const GRUPPI_SLOT: readonly { id: GruppoSlot; label: string; anteprima: string }[] = [
  { id: "novita", label: "Novità del mese", anteprima: "novita" },
  { id: "aperitivo", label: "Aperitivo della domenica", anteprima: "aperitivo" },
  { id: "burger", label: "I Burgers", anteprima: "menu" },
  { id: "pizza", label: "Le Pizze", anteprima: "menu" },
  { id: "carne", label: "La carne", anteprima: "menu" },
  { id: "natale", label: "Albero di Natale", anteprima: "natale" },
];

const mongolfieraAlt = "Murale della mongolfiera: Il giro del mondo in 80 giorni, Down Under Cafè Vanzago";
const polpoAlt = "Murale del polpo gigante: 20.000 leghe sotto i mari, Down Under Cafè Vanzago";
const centroAlt = "Lettering del murale: Voyage au centre de la Terre, Down Under Cafè Vanzago";
const cavernaAlt = "Murale della caverna con il monogramma DUC, Down Under Cafè Vanzago";
const carpeAlt = "Murale carpe diem, Down Under Cafè Vanzago";

export const FOTO_SLOTS: readonly FotoSlot[] = [
  slot("02", "novita", "novita", "carne", "4:3", "Foto 02 · 4:3", "taglio intero sul tagliere, dall'alto, sale grosso", "/murales/centro-terra.png", centroAlt, { vuoto: "quaderno" }),
  slot("03", "novita", "novita", "carne", "4:3", "Foto 03 · 4:3", "fette tagliate, cuore rosa ben visibile", "/murales/centro-terra.png", centroAlt, { vuoto: "quaderno" }),
  slot("04", "novita", "novita", "carne", "4:3", "Foto 04 · 4:3", "sulla griglia con la fiamma, di lato", "/murales/centro-terra.png", centroAlt, { vuoto: "quaderno" }),
  slot("05", "aperitivo", "aperitivo", "aperitivo", "4:5", "Foto 05 · 4:5", "Il piatto abbondante dall'alto, intero nel quadro, due drink ai lati. Deve sembrare tanto.", "/murales/carpe-diem.png", carpeAlt, { rotate: "n1" }),
  slot("06", "aperitivo", "aperitivo", "aperitivo", "1:1", "Foto 06 · 1:1", "Spritz o cocktail sul bancone, mano che lo prende.", "/murales/carpe-diem.png", carpeAlt, { rotate: "p1" }),
  slot("07", "aperitivo", "aperitivo", "aperitivo", "1:1", "Foto 07 · 1:1", "Tavolo pieno, bicchieri che brindano (niente facce).", "/murales/carpe-diem.png", carpeAlt, { rotate: "n15" }),
  slot("14", "burger", "burger", "burger", "4:5", "Foto 14 · 4:5", "Il burger simbolo, frontale ad altezza piatto: strati visibili, formaggio che cola, patatine dietro.", "/murales/mongolfiera.png", mongolfieraAlt, { rotate: "p1" }),
  slot("15", "burger", "burger", "burger", "1:1", "15 · 1:1", "Morso, sezione del burger", "/murales/mongolfiera.png", mongolfieraAlt),
  slot("16", "burger", "burger", "burger", "1:1", "16 · 1:1", "Carne sulla piastra", "/murales/mongolfiera.png", mongolfieraAlt),
  slot("17", "burger", "burger", "burger", "1:1", "17 · 1:1", "Bun pretzel e anelli di cipolla", "/murales/mongolfiera.png", mongolfieraAlt),
  slot("18", "pizza", "pizza", "pizza", "4:3", "Foto 18 · 4:3", "La pizza intera dall'alto sul tagliere, cornicione gonfio, un trancio appena staccato.", "/murales/polpo.png", polpoAlt, { rotate: "p1" }),
  slot("19", "pizza", "pizza", "pizza", "1:1", "19 · 1:1", "Filo di mozzarella che si allunga", "/murales/polpo.png", polpoAlt),
  slot("20", "pizza", "pizza", "pizza", "1:1", "20 · 1:1", "Burrata, crudo e pistacchio", "/murales/polpo.png", polpoAlt),
  slot("21", "pizza", "pizza", "pizza", "1:1", "21 · 1:1", "Pizza che esce dal forno", "/murales/polpo.png", polpoAlt),
  slot("22", "carne", "carne", "carne", "4:3", "Foto 22 · 4:3", "La costata tagliata sul tagliere, cuore rosa, sale grosso e chimichurri a lato.", "/murales/centro-terra.png", centroAlt, { rotate: "p1" }),
  slot("23", "carne", "carne", "carne", "1:1", "23 · 1:1", "Fiamma sulla griglia", "/murales/centro-terra.png", centroAlt),
  slot("24", "carne", "carne", "carne", "1:1", "24 · 1:1", "Pulled pork sfilacciato", "/murales/centro-terra.png", centroAlt),
  slot("25", "carne", "carne", "carne", "1:1", "25 · 1:1", "Taglio crudo, marezzatura", "/murales/centro-terra.png", centroAlt),
  slot("26", "novita", "novita", "carne", "4:5", "Foto 26 · costata · 4:5", "La costata del mese, sul tagliere, cuore rosa visibile.", "/murales/centro-terra.png", centroAlt, { vuoto: "quaderno" }),
  slot(
    "32",
    "novita",
    "novita",
    "birra",
    "3:4",
    "Foto 32 · La Renna Ciuca · 3:4",
    "La bottiglia intera, etichetta leggibile, fondo scuro.",
    "/murales/centro-terra.png",
    "Bottiglia della birra di Natale La Renna Ciuca, Birrificio Du Lac",
    { vuoto: "inchiostro" },
  ),
  slot("28", "natale", "natale", "albero", "4:5", "Foto 28 · albero · 4:5", "L'albero addobbato in sala, intero nel quadro.", "/murales/mongolfiera.png", mongolfieraAlt, { vuoto: "quaderno" }),
  slot("29", "natale", "natale", "albero", "4:5", "Foto 29 · albero · 4:5", "L'albero addobbato, un altro angolo della sala.", "/murales/mongolfiera.png", mongolfieraAlt, { vuoto: "quaderno" }),
  slot("30", "natale", "natale", "albero", "4:5", "Foto 30 · albero · 4:5", "L'albero e gli addobbi, da vicino.", "/murales/mongolfiera.png", mongolfieraAlt, { vuoto: "quaderno" }),
  slot("31", "natale", "natale", "albero", "4:5", "Foto 31 · albero · 4:5", "L'albero di Natale in sala, un'altra inquadratura.", "/murales/mongolfiera.png", mongolfieraAlt, { vuoto: "quaderno" }),
];

function slot(
  id: string,
  gruppo: GruppoSlot,
  sezione: FotoSection,
  prefisso: string,
  formato: FormatoSlot,
  etichetta: string,
  hint: string,
  fallbackSrc: string,
  fallbackAlt: string,
  extra?: { toneLight?: boolean; rotate?: FotoSlot["rotate"]; vuoto?: FotoSlot["vuoto"] },
): FotoSlot {
  return {
    id,
    gruppo,
    sezione,
    prefisso,
    formato,
    etichetta,
    hint,
    fallbackSrc,
    fallbackAlt,
    toneLight: extra?.toneLight,
    rotate: extra?.rotate,
    vuoto: extra?.vuoto ?? "murale",
  };
}

export function slotById(id: string): FotoSlot {
  const found = FOTO_SLOTS.find((item) => item.id === id);
  if (!found) throw new Error("Slot foto sconosciuto");
  return found;
}

export function isSlotId(id: string): boolean {
  return FOTO_SLOTS.some((item) => item.id === id);
}
