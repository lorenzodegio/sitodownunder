import { romeToday, romeWeekday } from "@/data/calendario";
import { oreDelGiorno } from "@/data/chiusure";
import { aperitivoDomenica, aperitivoDomenicaVisibile } from "@/data/format";
import { eventiAttivi, ID_APERITIVO_NATALE, prossimoMartedi } from "@/data/eventi";
import { nataleAttivo } from "@/lib/natale";

export type MomentoId = "evento" | "pranzo" | "nonna" | "aperitivo-domenica" | "natale" | "ape-cena";

/**
 * Chi vince, dall'alto in basso. Per spingere il pranzo basta metterlo per primo:
 * i componenti non si toccano.
 */
export const prioritaMomenti: readonly MomentoId[] = [
  "evento",
  "pranzo",
  "nonna",
  "aperitivo-domenica",
  "natale",
  "ape-cena",
];

export type VistaMomento = {
  id: MomentoId;
  kicker: string;
  titolo: string;
  testo: string;
  href: string;
  cta: string;
};

const FORMULA_NONNA = "Solo a cena, solo su prenotazione.";

export function minutiRoma(now = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Rome",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
  return hour * 60 + minute;
}

function giornoDopo(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1, 12)).toISOString().slice(0, 10);
}

function attivo(id: MomentoId, now: Date): boolean {
  const today = romeToday(now);
  const weekday = romeWeekday(today);
  const minutes = minutiRoma(now);
  if (id === "evento") {
    return eventiAttivi(now).some(
      (evento) => evento.id !== ID_APERITIVO_NATALE && evento.date.some((giorno) => giorno.data === today),
    );
  }
  const ore = oreDelGiorno(today, weekday);
  const haPranzo = ore.some(([start]) => start < 18 * 60);
  const haSera = ore.some(([start]) => start >= 18 * 60);
  if (id === "pranzo") return haPranzo && weekday >= 1 && weekday <= 5 && minutes < 15 * 60;
  if (id === "nonna") {
    const prossimo = prossimoMartedi(now);
    if (!prossimo) return false;
    if (prossimo.data === today) return minutes >= 15 * 60;
    return prossimo.data === giornoDopo(today);
  }
  if (id === "aperitivo-domenica") {
    return haSera && weekday === 0 && aperitivoDomenicaVisibile() && minutes >= 18 * 60 && minutes < 20 * 60;
  }
  if (id === "natale") {
    if (!nataleAttivo(now) || today > "2026-12-23") return false;
    return haSera;
  }
  return haSera;
}

function seraAperitivoNatale(now: Date): boolean {
  const today = romeToday(now);
  if (today !== "2026-12-19" && today !== "2026-12-20") return false;
  if (minutiRoma(now) < 18 * 60) return false;
  return eventiAttivi(now).some((evento) => evento.id === ID_APERITIVO_NATALE);
}

export function scegliMomento(now = new Date()): MomentoId | null {
  if (seraAperitivoNatale(now)) return "evento";
  return prioritaMomenti.find((id) => attivo(id, now)) ?? null;
}

export function presentaMomento(now = new Date(), piattiPranzo: readonly string[] = []): VistaMomento | null {
  if (seraAperitivoNatale(now)) {
    const stasera = romeToday(now) === "2026-12-20";
    return {
      id: "evento",
      kicker: stasera ? "Stasera" : "Domani",
      titolo: "L'aperitivo di Natale",
      testo: "Aperitivo a buffet, prima consumazione, pandoro e panettone. 15 €.",
      href: `/eventi#${ID_APERITIVO_NATALE}`,
      cta: "Vedi la serata",
    };
  }

  const id = scegliMomento(now);
  if (!id) return null;
  const today = romeToday(now);

  if (id === "evento") {
    const trovato = eventiAttivi(now)
      .flatMap((evento) => evento.date.filter((giorno) => giorno.data === today).map((giorno) => ({ evento, giorno })))
      .at(0);
    const nonna = trovato?.evento.id === "martedi-nonna";
    return {
      id,
      kicker: "Oggi",
      titolo: trovato?.evento.titolo ?? "Stasera",
      testo: trovato ? `${trovato.giorno.piatto}.${nonna ? ` ${FORMULA_NONNA}` : ""}` : "C’è una data in calendario.",
      href: "/eventi#prossimamente",
      cta: "Vedi la serata",
    };
  }

  if (id === "pranzo") {
    const elenco = piattiPranzo.filter(Boolean).slice(0, 4).join(", ");
    return {
      id,
      kicker: "Oggi a pranzo",
      titolo: "Il giro in 60 minuti",
      testo: elenco
        ? `${elenco}. Primo + secondo con contorno da 14€.`
        : "Primo + secondo con contorno da 14€. Primi e secondi da 7€.",
      href: "/pranzo",
      cta: "Guarda il menù",
    };
  }

  if (id === "nonna") {
    const prossimo = prossimoMartedi(now);
    const domani = prossimo?.data === giornoDopo(today);
    return {
      id,
      kicker: domani ? "Domani" : "Stasera",
      titolo: "Dalla nonna",
      testo: prossimo ? `${prossimo.piatto}. ${FORMULA_NONNA}` : FORMULA_NONNA,
      href: "/eventi#format-nonna",
      cta: "I martedì della nonna",
    };
  }

  if (id === "aperitivo-domenica") {
    return {
      id,
      kicker: "Domenica",
      titolo: aperitivoDomenica.titolo,
      testo: `${aperitivoDomenica.orario} · ${aperitivoDomenica.include} · ${aperitivoDomenica.prezzo}`,
      href: "/eventi#format-domenica",
      cta: "Prenota",
    };
  }

  if (id === "natale") {
    return {
      id,
      kicker: "Dicembre",
      titolo: "Cene di Natale",
      testo: "Tre menù per gruppi, da 20€. Almeno 10 persone.",
      href: "/cene-di-natale",
      cta: "Prenota per dicembre",
    };
  }

  return {
    id: "ape-cena",
    kicker: "Stasera",
    titolo: "Aperitivo e cena",
    testo: "Burger, carne e pizza. Cocktail al bancone.",
    href: "/menu",
    cta: "Cosa si mangia",
  };
}

export type CartaDelGiorno = {
  id: "pranzo" | "evento" | "natale" | "aperitivo-domenica";
  kicker: string;
  titolo: string;
  testo: string;
  href: string;
  natale?: boolean;
};

const PREZZO_PRANZO = "Primo + secondo con contorno da 14€";

/**
 * Le tre card della home: il pranzo (lun–ven), il prossimo evento o format, il Natale a dicembre.
 * Stessi dati di Prossimamente, del pranzo e delle cene di Natale.
 */
export function carteDelGiorno(now = new Date(), piattiPranzo: readonly string[] = []): CartaDelGiorno[] {
  const today = romeToday(now);
  const weekday = romeWeekday(today);
  const feriale = weekday >= 1 && weekday <= 5;
  const piatti = piattiPranzo.filter(Boolean).slice(0, 3).join(", ");
  const carte: CartaDelGiorno[] = [
    {
      id: "pranzo",
      kicker: feriale ? "Oggi a pranzo" : "A pranzo · lun–ven",
      titolo: feriale && piatti ? piatti : "Il giro del pranzo in 60 minuti",
      testo: PREZZO_PRANZO,
      href: "/pranzo",
    },
  ];

  const prossimo = eventiAttivi(now)
    .filter((evento) => evento.id !== ID_APERITIVO_NATALE)
    .sort((a, b) => a.next.data.localeCompare(b.next.data))[0];
  const domenica = aperitivoDomenicaVisibile();
  if (prossimo) {
    const nonna = prossimo.id === "martedi-nonna";
    carte.push({
      id: "evento",
      kicker: prossimo.next.data === today ? "Oggi" : prossimo.next.label,
      titolo: prossimo.titolo,
      testo: `${prossimo.next.piatto}.${nonna ? ` ${FORMULA_NONNA}` : ""}`,
      href: nonna ? "/eventi#format-nonna" : "/eventi#prossimamente",
    });
  } else if (domenica) {
    carte.push({
      id: "aperitivo-domenica",
      kicker: "Ogni domenica",
      titolo: `${aperitivoDomenica.titolo}, ${aperitivoDomenica.orario}`,
      testo: `${aperitivoDomenica.include} ${aperitivoDomenica.prezzo}`,
      href: "/eventi#format-domenica",
    });
  }

  if (nataleAttivo(now)) {
    const aperitivo = eventiAttivi(now).find((evento) => evento.id === ID_APERITIVO_NATALE);
    carte.push(
      aperitivo
        ? {
            id: "natale",
            kicker: aperitivo.tag[0] ?? aperitivo.next.label,
            titolo: aperitivo.titolo,
            testo: `${aperitivo.orario} · ${aperitivo.next.prezzo}`,
            href: `/cene-di-natale#${ID_APERITIVO_NATALE}`,
            natale: true,
          }
        : {
            id: "natale",
            kicker: "Dicembre",
            titolo: "Cene di Natale",
            testo: "Tre menù per gruppi, da 20€. Almeno 10 persone.",
            href: "/cene-di-natale",
            natale: true,
          },
    );
  } else if (prossimo && domenica) {
    carte.push({
      id: "aperitivo-domenica",
      kicker: "Ogni domenica",
      titolo: `${aperitivoDomenica.titolo}, ${aperitivoDomenica.orario}`,
      testo: `${aperitivoDomenica.include} ${aperitivoDomenica.prezzo}`,
      href: "/eventi#format-domenica",
    });
  }
  return carte;
}
