import Link from "next/link";
import { Murale } from "@/components/Murale";
import { romeToday } from "@/data/calendario";
import { carteDelGiorno } from "@/data/oggi";
import { loadMenuPranzo } from "@/lib/blob-archive";

const ROMANI = ["I", "II", "III"] as const;

const PUNTI = [
  {
    titolo: "Un romanzo alle pareti",
    testo: "Mongolfiera, faro, polpo e caverna: i murales di Jules Verne coprono le pareti.",
    murale: { src: "/murales/mongolfiera.png", width: 775, height: 907 },
  },
  {
    titolo: "Dal pranzo al dopocena",
    testo: "Pranzo in 60 minuti dal lunedì al venerdì, poi aperitivo e cena. L’asporto è sempre attivo.",
    murale: { src: "/murales/dirigibile.png", width: 347, height: 198 },
  },
  {
    titolo: "Milano ovest, senza traffico",
    testo: "Via I Maggio 1, sul lato di Vanzago che guarda Pregnana e Rho. Dalla Fiera Milano Rho non entri in Milano.",
    murale: { src: "/murales/faro.png", width: 357, height: 212 },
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
        <ol className="punti-lista">
          {PUNTI.map((punto, index) => (
            <li key={punto.titolo} className="punti-nota">
              <span className="punti-numero" aria-hidden="true">
                {ROMANI[index]}
              </span>
              <Murale
                src={punto.murale.src}
                alt=""
                decorative
                width={punto.murale.width}
                height={punto.murale.height}
                invert
                className="punti-murale"
              />
              <h3>{punto.titolo}</h3>
              <p>{punto.testo}</p>
            </li>
          ))}
        </ol>

        <div className="giorno-testa">
          <h2 className="giorno-titolo">la cosa del giorno</h2>
          <p className="nota-mano giorno-nota" aria-hidden="true">
            oggi c’è…
          </p>
        </div>
        <ol className="giorno-carte">
          {carte.map((carta, index) => (
            <li key={carta.id}>
              <Link className={carta.natale ? "giorno-carta is-natale" : "giorno-carta"} href={carta.href}>
                <span className="giorno-numero" aria-hidden="true">
                  N° {index + 1}
                </span>
                <span className="giorno-corpo">
                  <span className="giorno-kicker">{carta.kicker}</span>
                  <span className="giorno-nome">{carta.titolo}</span>
                  <span className="giorno-testo">
                    {carta.testo} <span aria-hidden="true">→</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
