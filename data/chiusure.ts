import { romeToday, romeWeekday } from "@/data/calendario";
import { hours, type MinuteRange } from "@/data/locale";

/**
 * Chiusure delle feste, fuso Europe/Rome, giorni inclusi.
 * La striscia, la pillola e la scheda seguono le quattro fasi
 * e spariscono dal 7 gennaio.
 * «Solo la sera» tiene le fasce che iniziano alle 18 o dopo.
 * Il lunedì non ha la sera: quel giorno resta chiuso.
 */

const INIZIO_SERA = 18 * 60;
const INIZIO_AVVISO = "2026-11-30";
const FINE_AVVISO = "2027-01-06";

const GIORNI = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"] as const;
const ORDINE = [1, 2, 3, 4, 5, 6, 0] as const;

type Modo = "chiuso" | "solo-sera";

type Periodo = {
  dal: string;
  al: string;
  modo: Modo;
};

const periodi: readonly Periodo[] = [
  { dal: "2026-12-07", al: "2026-12-08", modo: "chiuso" },
  { dal: "2026-12-24", al: "2027-01-01", modo: "chiuso" },
  { dal: "2027-01-02", al: "2027-01-06", modo: "solo-sera" },
];

const noteGiorno: Record<string, string> = {
  "2026-12-07": "Sant’Ambrogio",
  "2026-12-08": "Immacolata",
};

export type TonoTimbro = "chiusi" | "sera" | "sempre";

export type StrisciaFeste = {
  timbro: "CHIUSI" | "SOLO SERA";
  tono: "chiusi" | "sera";
  forte: string;
  resto: string;
  /** Sul telefono, al posto di `resto`. Se manca, resta la frase intera. */
  restoBreve: string | null;
};

export type PillolaFeste = {
  testo: string;
  breve: string;
};

export type VoceFeste = {
  timbro: "CHIUSI" | "SOLO SERA" | "ORARI DI SEMPRE";
  tono: TonoTimbro;
  titolo: string;
  nota: string;
};

/** Riga della scheda con l'ultimo giorno (Europe/Rome) in cui si vede; null = fino a fine avviso. */
type VoceDatata = VoceFeste & { al: string | null };

export type RigaSettimana = {
  day: number;
  nome: string;
  nota: string | null;
  timbro: "CHIUSO" | null;
  /** null = orari di sempre, da leggere in tabella. */
  ore: readonly MinuteRange[] | null;
};

export type SettimanaOre = {
  datata: boolean;
  righe: RigaSettimana[];
};

export type EccezioneSchema = {
  dal: string;
  al: string;
  ranges: readonly MinuteRange[];
};

const scheda: readonly VoceDatata[] = [
  {
    timbro: "CHIUSI",
    tono: "chiusi",
    titolo: "Lunedì 7 e martedì 8 dicembre",
    al: "2026-12-08",
    nota: "Sant’Ambrogio e l’Immacolata",
  },
  {
    timbro: "CHIUSI",
    tono: "chiusi",
    titolo: "Da giovedì 24 dicembre a venerdì 1 gennaio",
    al: "2027-01-01",
    nota: "il Nautilus va in rada per le feste",
  },
  {
    timbro: "SOLO SERA",
    tono: "sera",
    titolo: "Da sabato 2 a mercoledì 6 gennaio",
    al: "2027-01-06",
    nota: "niente pranzo, si salpa la sera",
  },
  {
    timbro: "ORARI DI SEMPRE",
    tono: "sempre",
    titolo: "Da giovedì 7 gennaio",
    al: null,
    nota: "tutto come prima, pranzo compreso",
  },
];

function spostaGiorno(iso: string, delta: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + delta, 12)).toISOString().slice(0, 10);
}

export function giornoPrima(iso: string): string {
  return spostaGiorno(iso, -1);
}

function giornoDopo(iso: string): string {
  return spostaGiorno(iso, 1);
}

function nelPeriodo(iso: string, dal: string, al: string): boolean {
  return iso >= dal && iso <= al;
}

export function chiusuraDelGiorno(iso: string): Modo | null {
  return periodi.find((periodo) => nelPeriodo(iso, periodo.dal, periodo.al))?.modo ?? null;
}

/** Orari effettivi di quel giorno. Senza eccezione, gli orari di sempre. */
export function oreDelGiorno(iso: string, weekday: number): readonly MinuteRange[] {
  const base = hours[weekday] ?? [];
  const modo = chiusuraDelGiorno(iso);
  if (modo === "chiuso") return [];
  if (modo === "solo-sera") return base.filter(([start]) => start >= INIZIO_SERA);
  return base;
}

function avvisoAcceso(today: string): boolean {
  return nelPeriodo(today, INIZIO_AVVISO, FINE_AVVISO);
}

/** Striscia in cima. Una fase alla volta. Dal 7 gennaio non c’è. */
export function strisciaFeste(now = new Date()): StrisciaFeste | null {
  const today = romeToday(now);
  if (!avvisoAcceso(today)) return null;
  if (today <= "2026-12-06") {
    return {
      timbro: "CHIUSI",
      tono: "chiusi",
      forte: "Lunedì 7 e martedì 8 dicembre siamo chiusi.",
      resto: "Sant’Ambrogio e l’Immacolata: la ciurma si prende il ponte.",
      restoBreve: "Buon ponte!",
    };
  }
  if (today <= "2026-12-08") {
    return {
      timbro: "CHIUSI",
      tono: "chiusi",
      forte: "Oggi siamo chiusi per il ponte.",
      resto: "Si riapre mercoledì 9 alle 11:30.",
      restoBreve: null,
    };
  }
  if (today <= "2027-01-01") {
    return {
      timbro: "CHIUSI",
      tono: "chiusi",
      forte: "Dal 24 dicembre al 1 gennaio siamo chiusi.",
      resto: "Dal 2 al 6 gennaio solo la sera.",
      restoBreve: null,
    };
  }
  return {
    timbro: "SOLO SERA",
    tono: "sera",
    forte: "Fino al 6 gennaio siamo aperti solo la sera.",
    resto: "Dal 7 si torna agli orari di sempre.",
    restoBreve: null,
  };
}

/**
 * Pillola dell’hero quando il locale è chiuso per le feste.
 * `prossimo` è l’orario di riapertura di oggi, se c’è.
 */
export function pillolaFeste(iso: string, prossimo: string | null): PillolaFeste | null {
  if (iso === "2026-12-07") {
    return {
      testo: "Chiusi per Sant’Ambrogio · si riapre mercoledì 9 alle 11:30",
      breve: "Chiusi per Sant’Ambrogio · si riapre mer 9 alle 11:30",
    };
  }
  if (iso === "2026-12-08") {
    return {
      testo: "Chiusi per l’Immacolata · si riapre mercoledì 9 alle 11:30",
      breve: "Chiusi per l’Immacolata · si riapre mer 9 alle 11:30",
    };
  }
  if (nelPeriodo(iso, "2026-12-24", "2027-01-01")) {
    return {
      testo: "Chiusi per le feste · si riapre sabato 2 gennaio alle 18:30",
      breve: "Chiusi per le feste · si riapre sab 2 alle 18:30",
    };
  }
  if (nelPeriodo(iso, "2027-01-02", "2027-01-06") && prossimo) {
    return {
      testo: `Ora chiusi · stasera si apre alle ${prossimo}`,
      breve: `Ora chiusi · stasera alle ${prossimo}`,
    };
  }
  return null;
}

/**
 * Scheda «Orari delle feste», finché l’avviso è acceso.
 * Una riga sparisce dal giorno dopo il suo ultimo giorno (fuso Europe/Rome).
 */
export function schedaFeste(now = new Date()): readonly VoceFeste[] | null {
  const today = romeToday(now);
  if (!avvisoAcceso(today)) return null;
  return scheda.filter((voce) => voce.al === null || today <= voce.al).map(({ timbro, tono, titolo, nota }) => ({ timbro, tono, titolo, nota }));
}

function lunediDi(iso: string): string {
  const weekday = romeWeekday(iso);
  const delta = weekday === 0 ? -6 : 1 - weekday;
  return spostaGiorno(iso, delta);
}

function stesseOre(a: readonly MinuteRange[], b: readonly MinuteRange[]): boolean {
  return a.length === b.length && a.every((range, index) => range[0] === b[index]?.[0] && range[1] === b[index]?.[1]);
}

/** La settimana di lunedì–domenica che contiene oggi. Con una chiusura, le righe portano la data. */
export function settimanaOre(now = new Date()): SettimanaOre {
  const start = lunediDi(romeToday(now));
  const bozza = ORDINE.map((day, index) => {
    const iso = spostaGiorno(start, index);
    const modo = chiusuraDelGiorno(iso);
    const effettive = oreDelGiorno(iso, day);
    const base = hours[day] ?? [];
    const diversa = modo !== null && !stesseOre(effettive, base);
    return { day, iso, modo, effettive, diversa };
  });
  const datata = bozza.some((giorno) => giorno.diversa);
  return {
    datata,
    righe: bozza.map((giorno) => {
      const numero = Number(giorno.iso.slice(8, 10));
      const vuoto = giorno.effettive.length === 0;
      return {
        day: giorno.day,
        nome: datata ? `${GIORNI[giorno.day]} ${numero}` : GIORNI[giorno.day],
        nota: datata ? (noteGiorno[giorno.iso] ?? (giorno.modo === "chiuso" && vuoto ? "Feste" : null)) : null,
        timbro: datata && vuoto ? "CHIUSO" : null,
        ore: datata ? giorno.effettive : null,
      };
    }),
  };
}

/** Giorni in cui l’orario non è quello di sempre. I giorni già passati non escono. */
export function eccezioniSchema(now = new Date()): EccezioneSchema[] {
  const today = romeToday(now);
  const giorni: { iso: string; ranges: readonly MinuteRange[] }[] = [];

  for (const periodo of periodi) {
    for (let iso = periodo.dal; iso <= periodo.al; iso = giornoDopo(iso)) {
      if (iso < today) continue;
      const weekday = romeWeekday(iso);
      const effettive = oreDelGiorno(iso, weekday);
      if (stesseOre(effettive, hours[weekday] ?? [])) continue;
      giorni.push({ iso, ranges: effettive });
    }
  }

  const gruppi: EccezioneSchema[] = [];
  for (const giorno of giorni) {
    const ultimo = gruppi.at(-1);
    if (ultimo && giornoDopo(ultimo.al) === giorno.iso && stesseOre(ultimo.ranges, giorno.ranges)) {
      ultimo.al = giorno.iso;
      continue;
    }
    gruppi.push({ dal: giorno.iso, al: giorno.iso, ranges: giorno.ranges });
  }
  return gruppi;
}
