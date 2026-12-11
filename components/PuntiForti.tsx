import Link from "next/link";
import { romeToday } from "@/data/calendario";
import { carteDelGiorno } from "@/data/oggi";
import { loadMenuPranzo } from "@/lib/blob-archive";

const PUNTI = [
  {
    titolo: "Un romanzo alle pareti",
    testo: "Mongolfiera, faro, polpo e caverna: i murales di Jules Verne coprono le pareti.",
    icona: (
      <>
        <path d="M6 8c5-2 10-2 14 1v22c-4-3-9-3-14-1z" />
        <path d="M34 8c-5-2-10-2-14 1v22c4-3 9-3 14-1z" />
      </>
    ),
  },
  {
    titolo: "Dal pranzo al dopocena",
    testo: "Pranzo in 60 minuti dal lunedì al venerdì, poi aperitivo e cena. L’asporto è sempre attivo.",
    icona: (
      <>
        <circle cx="20" cy="20" r="13" />
        <path d="M20 12v8l6 4" />
      </>
    ),
  },
  {
    titolo: "Milano ovest, senza traffico",
    testo: "Via I Maggio 1, sul lato di Vanzago che guarda Pregnana e Rho. Dalla Fiera Milano Rho non entri in Milano.",
    icona: (
      <>
        <path d="M20 35s11-10 11-19a11 11 0 0 0-22 0c0 9 11 19 11 19z" />
        <circle cx="20" cy="16" r="4" />
      </>
    ),
  },
] as const;

export async function PuntiForti() {
  const now = new Date();
  const menu = await loadMenuPranzo().catch(() => null);
  const piatti = menu?.giorni.find((giorno) => giorno.data === romeToday(now))?.voci.map((voce) => voce.nome) ?? [];
  const carte = carteDelGiorno(now, piatti);

  return (
    <section className="punti" aria-labelledby="punti-title">
      <div className="punti-wrap">
        <h2 id="punti-title" className="sr-only">
          Perché passare
        </h2>
        <ul className="punti-lista">
          {PUNTI.map((punto) => (
            <li key={punto.titolo}>
              <svg className="punti-icona" aria-hidden="true" viewBox="0 0 40 40">
                {punto.icona}
              </svg>
              <h3>{punto.titolo}</h3>
              <p>{punto.testo}</p>
            </li>
          ))}
        </ul>

        <h2 className="giorno-titolo">la cosa del giorno</h2>
        <ul className="giorno-carte">
          {carte.map((carta) => (
            <li key={carta.id}>
              <Link className={carta.natale ? "giorno-carta is-natale" : "giorno-carta"} href={carta.href}>
                <span className="giorno-kicker">{carta.kicker}</span>
                <span className="giorno-nome">{carta.titolo}</span>
                <span className="giorno-testo">
                  {carta.testo} <span aria-hidden="true">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
