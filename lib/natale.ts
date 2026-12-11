import { fineNatale, giornoRomaISO } from "@/lib/fase";

/**
 * Pagina "Cene di Natale", voce in navbar e card del giorno.
 * Preview e sviluppo: accesa. Production: accesa solo con NATALE_ATTIVO=1.
 * Dopo la fine del Natale (6 gennaio 2027, o NEXT_PUBLIC_NATALE_FINE), fuso Europe/Rome, si spegne comunque.
 */
export function nataleAttivo(now: Date = new Date(), fine: string = fineNatale()): boolean {
  if (giornoRomaISO(now) > fine) return false;
  if (process.env.VERCEL_ENV !== "production") return true;
  return process.env.NATALE_ATTIVO === "1";
}
