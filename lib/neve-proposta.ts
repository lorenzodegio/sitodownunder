/** Neve sul bordo della card. Stabile in SSR: il seme è l'id, non l'orologio. */

function seme(testo: string): number {
  let hash = 2166136261;
  for (let i = 0; i < testo.length; i += 1) {
    hash ^= testo.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function serie(partenza: number): () => number {
  let stato = partenza >>> 0;
  return () => {
    stato = (stato + 0x6d2b79f5) | 0;
    let t = Math.imul(stato ^ (stato >>> 15), 1 | stato);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type NeveBordo = {
  ombra: string;
  corpo: string;
  luce: string;
};

/** Profilo che si assottiglia ai lati, con 2 o 3 colature morbide. */
export function neveProposta(id: string): NeveBordo {
  const casuale = serie(seme(id));
  const passi = 151;
  const x: number[] = [];
  const sopra: number[] = [];
  const sotto: number[] = [];
  for (let i = 0; i < passi; i += 1) {
    const posizione = (i * 300) / (passi - 1);
    const centro = Math.sin(Math.PI * (posizione / 300));
    const rumore = (casuale() - 0.5) * centro;
    x.push(posizione);
    sopra.push(8 - centro * (1.1 + casuale() * 3.6) + rumore * 0.7);
    sotto.push(8 + centro * (2.1 + casuale() * 3.5) + rumore * 0.5);
  }
  const colature = 2 + (casuale() > 0.45 ? 1 : 0);
  for (let n = 0; n < colature; n += 1) {
    const centro = 36 + casuale() * 228;
    const larghezza = 10 + casuale() * 10;
    const lunghezza = 4 + casuale() * 4;
    for (let i = 0; i < passi; i += 1) {
      const distanza = (x[i] - centro) / (larghezza / 2);
      if (distanza * distanza < 1) {
        const campana = Math.cos((distanza * Math.PI) / 2);
        sotto[i] += lunghezza * campana * campana;
      }
    }
  }
  const punto = (valore: number) => valore.toFixed(2);
  let luce = "M0 8";
  for (let i = 0; i < passi; i += 1) luce += ` L${punto(x[i])} ${punto(sopra[i])}`;
  let chiusura = "";
  for (let i = passi - 1; i >= 0; i -= 1) chiusura += ` L${punto(x[i])} ${punto(sotto[i])}`;
  const corpo = `${luce}${chiusura} Z`;
  return { ombra: corpo, corpo, luce };
}

export type FioccoFoto = { left: string; top: string; size: number };

/** Due fiocchetti sulla foto, mai sull'angolo del nastro. */
export function fiocchiProposta(id: string): readonly FioccoFoto[] {
  const casuale = serie(seme(`${id}:fiocchi`));
  return [0, 1].map(() => ({
    left: `${Math.round(56 + casuale() * 34)}%`,
    top: `${Math.round(8 + casuale() * 64)}%`,
    size: 7 + Math.round(casuale() * 4),
  }));
}
