import Image from "next/image";
import Link from "next/link";
import { Decorazioni } from "@/components/Decorazioni";
import { NeveCaduta } from "@/components/NeveCaduta";
import { Nuvole } from "@/components/Nuvole";
import { OpeningBadge } from "@/components/OpeningBadge";
import { site } from "@/content/site";
import { theme } from "@/data/theme";
import { nataleAttivo } from "@/lib/natale";
import { stagioneAttiva } from "@/lib/season";
import { URL_NATALE, URL_PDF } from "@/lib/navigazione";
import { whatsappLink } from "@/lib/whatsapp";

const stars = [
  [90, 80, 2.4, ""],
  [310, 40, 1.8, ".6s"],
  [520, 110, 2.2, "1.2s"],
  [700, 50, 1.6, ".3s"],
  [930, 90, 2.4, "1.8s"],
  [1150, 40, 1.8, ".9s"],
  [1320, 130, 2.2, "1.5s"],
  [620, 300, 1.6, "2.1s"],
  [60, 360, 1.8, ".4s"],
] as const;

export async function Hero() {
  const [lunch, ape, cena, again] = site.hero.lines;
  const natale = nataleAttivo();
  const neve = (await stagioneAttiva())?.decorazioni.tipo === "neve";

  return (
    <section className="hero hero-centro">
      <svg className="skyline" aria-hidden="true" viewBox="0 0 1400 600" preserveAspectRatio="xMidYMid slice">
        <g fill="var(--fondo)">
          {stars.map(([cx, cy, r, delay]) => (
            <circle key={`${cx}-${cy}`} className="tw" style={delay ? { animationDelay: delay } : undefined} cx={cx} cy={cy} r={r} />
          ))}
        </g>
        <path
          className="dash"
          d="M-20 575C260 540 460 596 720 560S1180 528 1420 548"
          fill="none"
          stroke="var(--fondo)"
          strokeOpacity={0.35}
          strokeWidth={2}
          strokeDasharray="6 10"
          strokeLinecap="round"
        />
      </svg>
      {neve ? <NeveCaduta /> : null}
      <Decorazioni dove="hero" />
      <div className="hero-colonna">
        <Image className="hero-logo in d1" src="/logo-duc.svg" alt="Logo Down Under Cafè" width={112} height={112} unoptimized priority />
        <OpeningBadge />
        <h1 className="hero-h1">Burger, pizza e aperitivo a Vanzago</h1>
        <p className="hero-title">
          <span className="in d1">{lunch}</span>
          <span className="in d2 stroke">{ape}</span>
          <span className="in d3">{cena}</span>
          <span className="in d4 soft">{again}</span>
        </p>
        <p className="hero-lead in d4">{site.hero.lead}</p>
        <div className="hero-actions in d5">
          <a className="pill btn-solid" href={whatsappLink("Ciao, vorrei prenotare un tavolo.")}>
            Prenota il tavolo
          </a>
          <a className="btn-secondario" href={URL_PDF} download>
            Menù PDF
          </a>
        </div>
        {natale ? (
          <Link className="nota-mano hero-nota" href={URL_NATALE}>
            Cene di Natale <span aria-hidden="true">→</span>
          </Link>
        ) : null}
      </div>
      <Nuvole color={theme.carta} />
    </section>
  );
}
