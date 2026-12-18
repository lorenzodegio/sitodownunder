/**
 * Le pagine del sito, la navbar, il menu da smartphone e le vecchie ancore della home.
 * Niente import: lo usano sia il server sia lo script che gira in home prima del resto.
 */

export type Pagina = { href: string; label: string };

export type VoceMobile = {
  href: string;
  label: string;
  nota?: string;
  /** Scarica il file invece di aprire una pagina. */
  scarica?: boolean;
  evidenza?: boolean;
};

export const URL_NATALE = "/cene-di-natale";
export const URL_PDF = "/menu/pdf";
export const URL_INFO = "/info";

/** Navbar da desktop. «Natale» c'è solo finché la pagina è accesa. */
export function pagineNav(natale: boolean): Pagina[] {
  return [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Menù" },
    { href: "/pranzo", label: "Pranzo" },
    { href: "/eventi", label: "Eventi" },
    ...(natale ? [{ href: URL_NATALE, label: "Natale" }] : []),
    { href: URL_INFO, label: "Info e orari" },
    { href: "/contatti", label: "Contatti" },
  ];
}

/** Menu da smartphone, in quest'ordine. */
export function vociMobile(natale: boolean): VoceMobile[] {
  return [
    { href: "/pranzo", label: "Pranzo del giorno", nota: "lun–ven" },
    { href: URL_PDF, label: "Menù PDF", nota: "scarica ↓", scarica: true },
    { href: "/eventi", label: "Eventi e aperitivi" },
    ...(natale ? [{ href: URL_NATALE, label: "Natale", nota: "dicembre", evidenza: true }] : []),
    { href: URL_INFO, label: "Info e orari", nota: "orari e feste" },
    { href: "/contatti", label: "Contatti" },
  ];
}

/** La pagina attuale, per la sottolineatura in navbar. */
export function paginaAttiva(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Le ancore della home di prima, che stanno su QR code e Instagram.
 * `natale` vale solo per `#natale`: a pagina spenta si va sugli eventi.
 */
export const ANCORE_VECCHIE: Readonly<Record<string, string>> = {
  menu: "/menu",
  novita: "/menu#novita",
  pranzo: "/pranzo",
  eventi: "/eventi",
  prossimamente: "/eventi",
  "format-nonna": "/eventi#format-nonna",
  "format-domenica": "/eventi#format-domenica",
  "aperitivo-natale-2026": "/eventi#aperitivo-natale-2026",
  info: "/info",
  "orari-feste": "/info#orari-feste",
  zona: "/contatti#zona",
  faq: "/contatti#faq",
  natale: URL_NATALE,
};

/**
 * Dove porta una vecchia ancora della home. Null se l'ancora non è tra quelle vecchie.
 * Scritta senza riferimenti esterni: il suo testo finisce così com'è nello script della home.
 */
export function destinazioneAncora(
  hash: string,
  mappa: Readonly<Record<string, string>>,
  natale: boolean,
): string | null {
  let nome = hash.charAt(0) === "#" ? hash.slice(1) : hash;
  try {
    nome = decodeURIComponent(nome);
  } catch {
    return null;
  }
  if (!nome || !Object.prototype.hasOwnProperty.call(mappa, nome)) return null;
  if (nome === "natale" && !natale) return "/eventi";
  return mappa[nome];
}

/** Lo script inline della home: gira prima del resto e porta subito alla pagina nuova. */
export function scriptAncoreVecchie(natale: boolean): string {
  const mappa = JSON.stringify(ANCORE_VECCHIE);
  return `(function(){var f=(${destinazioneAncora.toString()});function v(){var d=f(location.hash,${mappa},${natale ? "true" : "false"});if(d)location.replace(d);}v();addEventListener("hashchange",v);})();`;
}
