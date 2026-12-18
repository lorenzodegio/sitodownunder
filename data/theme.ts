import type { CSSProperties } from "react";

/**
 * Palette e colori della base (livello 0).
 * I componenti usano le variabili CSS, non questi valori scritti a mano.
 * Senza stagione, hero e accento restano inchiostro e tiffany.
 */
export const theme = {
  inchiostro: "#1E282B",
  carta: "#F6EFDF",
  biglietto: "#FFFCF4",
  burro: "#F3DFA2",
  burroChiaro: "#F3DFA2",
  salvia: "#B9C8AE",
  terracotta: "#E3A08A",
  rame: "#C98A63",
  inchiostroMano: "#B8604A",
  tiffany: "#A6DCCB",
  /** Rosso di Natale: solo colore stagionale, finché la stagione è attiva. */
  nataleRosso: "#B5372E",
  /** Bianco freddo dell'inverno: prende il posto di carta e biglietto solo finché la stagione è attiva. */
  invernoCarta: "#F0F4F7",
  invernoBiglietto: "#FAFCFD",
  /** Fondo pagina già in uso. Non è la carta dei capitoli. */
  fondo: "#F6EFDF",
  burroBase: "#F3DFA2",
  salviaBase: "#B9C8AE",
  coccio: "#B8604A",
  muto: "rgba(30, 40, 43, 0.8)",
  mutoChiaro: "rgba(246, 239, 223, 0.78)",
  statoNeutro: "rgba(246, 239, 223, 0.6)",
  statoChiuso: "#E3A08A",
  bianco: "#FFFCF4",
  demo: "#1E282B",
  corda: "rgba(30, 40, 43, 0.18)",
  blush: "#E3A08A",
  crema: "#FFFCF4",
  avorio: "#FFFCF4",
  muschio: "rgba(30, 40, 43, 0.9)",
  ardesia: "rgba(30, 40, 43, 0.8)",
  testoMuto: "rgba(30, 40, 43, 0.85)",
  testoFaq: "rgba(30, 40, 43, 0.92)",
  barra: "rgba(30, 40, 43, 0.9)",
  linea: "rgba(30, 40, 43, 0.18)",
  lineaMedia: "rgba(30, 40, 43, 0.3)",
  lineaForte: "rgba(30, 40, 43, 0.55)",
  lineaChiara: "rgba(246, 239, 223, 0.2)",
  velo: "rgba(246, 239, 223, 0.06)",
  veloForte: "rgba(246, 239, 223, 0.72)",
  ombraMorbida: "rgba(246, 239, 223, 0.08)",
  ombra: "rgba(0, 0, 0, 0.7)",
  bagliore: "rgba(166, 220, 203, 0.5)",
  baglioreSpento: "rgba(166, 220, 203, 0)",
  tratteggio: "rgba(243, 223, 162, 0.45)",
  cartaMorbida: "rgba(246, 239, 223, 0.88)",
  cartaVelata: "rgba(246, 239, 223, 0.85)",
  rigaSalvia: "rgba(185, 200, 174, 0.45)",
} as const;

export type Theme = typeof theme;

function kebab(name: string) {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

/** Variabili applicate su <html>. I nomi storici (--ink, --paper, …) restano alias. */
export function themeStyle(
  season?: {
    fondoHero: string;
    accento: string;
    carta?: string;
    biglietto?: string;
  } | null,
): React.CSSProperties {
  const style: Record<string, string> = {};
  for (const [name, value] of Object.entries(theme)) {
    style[`--${kebab(name)}`] = value;
  }
  style["--ink"] = theme.inchiostro;
  style["--paper"] = theme.fondo;
  style["--accent"] = theme.tiffany;
  style["--spot"] = theme.tiffany;
  style["--hero-bg"] = theme.inchiostro;
  style["--mutedL"] = theme.muto;
  style["--mutedD"] = theme.mutoChiaro;
  style["--lineL"] = theme.linea;
  style["--lineD"] = theme.lineaChiara;
  style["--status-neutral"] = theme.statoNeutro;
  style["--status-open"] = theme.tiffany;
  style["--status-closed"] = theme.statoChiuso;
  style["--butter"] = theme.burroBase;
  style["--sage"] = theme.salviaBase;
  style["--coccio"] = theme.coccio;
  style["--fondo-hero"] = season?.fondoHero ?? theme.inchiostro;
  style["--accento"] = season?.accento ?? theme.tiffany;
  // Le stagioni cambiano fondo della hero e accento (livello 1).
  // L'inverno, su richiesta di Lorenzo (18/12/2026), porta anche le superfici chiare su un bianco freddo:
  // carta e biglietto cambiano valore, tutto il resto del sito le legge dalle stesse variabili.
  if (season?.carta) {
    for (const nome of ["--carta", "--fondo", "--paper"]) style[nome] = season.carta;
  }
  if (season?.biglietto) {
    for (const nome of ["--biglietto", "--bianco", "--crema", "--avorio"]) style[nome] = season.biglietto;
  }
  return style as CSSProperties;
}
