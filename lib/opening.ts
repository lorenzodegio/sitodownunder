import { site, type MinuteRange, type Weekday } from "@/content/site";
import { romeToday, romeWeekday } from "@/data/calendario";
import { chiusuraDelGiorno, giornoPrima, oreDelGiorno, pillolaFeste, type PillolaFeste } from "@/data/chiusure";
import { hoursPlaceholder } from "@/data/locale";

export type OpeningKind = "neutral" | "open" | "closed";

export type OpeningSnapshot = {
  text: string;
  kind: OpeningKind;
  /** -1 sul server: nessuna riga evidenziata, così l’HTML coincide con l’hydration. */
  today: number;
  /**
   * Orari di oggi se c’è un’eccezione. null = orari di sempre.
   * Array vuoto = chiusi tutto il giorno.
   */
  oggi: readonly MinuteRange[] | null;
  /** Testo della pillola al posto di quello generico, nei giorni di chiusura. */
  festivo: PillolaFeste | null;
};

export const serverOpening: OpeningSnapshot = site.hours
  ? { text: site.openingCopy.neutral, kind: "neutral", today: -1, oggi: null, festivo: null }
  : { text: hoursPlaceholder, kind: "neutral", today: -1, oggi: null, festivo: null };

function isWeekday(value: number): value is Weekday {
  return value >= 0 && value <= 6;
}

/** Stessa conversione dello script originale: l’orologio di Roma, letto in locale. */
export function romeNow(now = new Date()): Date {
  return new Date(now.toLocaleString("en-US", { timeZone: "Europe/Rome" }));
}

export function formatMinutes(total: number): string {
  const minutes = total % 1440;
  const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mins = String(minutes % 60).padStart(2, "0");
  return `${hours}:${mins}`;
}

export function formatDayRanges(ranges: readonly MinuteRange[]): string {
  return ranges.map(([start, end]) => `${formatMinutes(start)}–${formatMinutes(end)}`).join("\n");
}

export function computeOpening(instant = new Date()): OpeningSnapshot {
  if (!site.hours) return serverOpening;

  try {
    const clock = romeNow(instant);
    if (Number.isNaN(clock.getTime())) return serverOpening;

    const todayIso = romeToday(instant);
    const day = romeWeekday(todayIso);
    if (!isWeekday(day)) return serverOpening;

    const minutes = clock.getHours() * 60 + clock.getMinutes();
    const yesterdayIso = giornoPrima(todayIso);
    const yesterday = romeWeekday(yesterdayIso);
    if (!isWeekday(yesterday)) return serverOpening;

    const todayRanges = oreDelGiorno(todayIso, day);
    const yesterdayRanges = oreDelGiorno(yesterdayIso, yesterday);
    const oggi = chiusuraDelGiorno(todayIso) ? todayRanges : null;
    let close: number | null = null;

    for (const range of todayRanges) {
      if (minutes >= range[0] && minutes < range[1]) close = range[1];
    }
    for (const range of yesterdayRanges) {
      if (minutes + 1440 >= range[0] && minutes + 1440 < range[1]) close = range[1];
    }

    if (close !== null) {
      return {
        text: site.openingCopy.open(formatMinutes(close)),
        kind: "open",
        today: day,
        oggi,
        festivo: null,
      };
    }

    const next = todayRanges.find((range) => range[0] > minutes);
    const festivo = pillolaFeste(todayIso, next ? formatMinutes(next[0]) : null);
    return {
      text: festivo?.testo ?? (next ? site.openingCopy.reopen(formatMinutes(next[0])) : site.openingCopy.closed),
      kind: "closed",
      today: day,
      oggi,
      festivo,
    };
  } catch {
    return serverOpening;
  }
}
