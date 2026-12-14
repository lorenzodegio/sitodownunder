import Image from "next/image";
import Link from "next/link";
import { Murale } from "@/components/Murale";
import { site, type Weekday } from "@/content/site";
import { hoursPlaceholder, locale } from "@/data/locale";
import { pagineLocali } from "@/data/pagine-locali";
import { formatDayRanges } from "@/lib/opening";

const tilts = ["tilt-2", "tilt-15", "tilt-n1"] as const;
const BREVI = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"] as const;

/** Giorni di fila con gli stessi orari stanno su una riga: «Mar–Gio». */
function righeOrari(): { giorni: string; ore: string }[] {
  if (!site.hours) return [{ giorni: "Orari", ore: hoursPlaceholder }];
  const righe: { da: number; a: number; ore: string }[] = [];
  for (const day of site.hoursOrder) {
    const ore = formatDayRanges(site.hours[day as Weekday]);
    const ultima = righe.at(-1);
    if (ultima && ultima.ore === ore) ultima.a = day;
    else righe.push({ da: day, a: day, ore });
  }
  return righe.map((riga) => ({
    giorni: riga.da === riga.a ? site.dayNames[riga.da] : `${BREVI[riga.da]}–${BREVI[riga.a]}`,
    ore: riga.ore,
  }));
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-colonne">
        <div className="footer-col footer-contatti">
          <h2 className="footer-titolo">I nostri contatti</h2>
          <p>
            Chiama o scrivi:{" "}
            <a className="footer-link" href={site.phone.tel}>
              {site.phone.display}
            </a>
          </p>
          <p>
            Vieni a trovarci:
            <br />
            <a className="footer-link" href={locale.hasMap}>
              {locale.addressFull}
            </a>
          </p>
        </div>
        <div className="footer-col footer-marchio">
          <Image className="footer-logo" src="/logo-duc.svg" alt="Logo Down Under Cafè" width={120} height={120} unoptimized />
          <a className="footer-link" href={site.instagram.url}>
            {site.instagram.handle}
          </a>
        </div>
        <div className="footer-col footer-orari">
          <h2 className="footer-titolo">Orari</h2>
          <table className="footer-tabella-orari">
            <tbody>
              {righeOrari().map((riga) => (
                <tr key={riga.giorni}>
                  <th scope="row">{riga.giorni}</th>
                  <td>{riga.ore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="footer-legal">
        {locale.legalName}
        {" · "}P. IVA {locale.vat}
        {" · "}PEC{" "}
        <a className="footer-pec" href={`mailto:${locale.pec}`}>
          {locale.pec}
        </a>
      </p>
      <nav className="footer-local" aria-label="Pagine locali">
        <h2 className="footer-titolo">Ci trovi vicino a…</h2>
        <ul>
          {pagineLocali.map((page) => (
            <li key={page.slug}>
              <Link href={`/${page.slug}`}>{page.navLabel}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="footer-lines">
        {site.footer.lines.map((line, index) => (
          <span key={line} className={`rib rib-lg ${tilts[index]}`}>
            {line}
          </span>
        ))}
      </div>
      <details className="toilettes-egg">
        <summary>{site.footer.note}</summary>
        <Murale
          src="/murales/mano-toilettes.png"
          alt=""
          decorative
          width={352}
          height={678}
          invert
          className="toilettes-img"
        />
      </details>
    </footer>
  );
}
