import { CosaDelGiorno } from "@/components/CosaDelGiorno";
import { Faro } from "@/components/Faro";
import { Decorazioni } from "@/components/Decorazioni";
import { HoursTable } from "@/components/HoursTable";
import { OrariFeste } from "@/components/OrariFeste";
import { site } from "@/content/site";
import { schedaFeste, settimanaOre } from "@/data/chiusure";
import { whatsappLink } from "@/lib/whatsapp";

export async function Info({ livello = "h2" }: { livello?: "h1" | "h2" }) {
  const Titolo = livello;
  const settimana = settimanaOre();
  const scheda = schedaFeste();

  return (
    <section id="info" className="section section-sea" aria-labelledby="info-title">
      <Decorazioni dove="info" />
      <div className="wrap">
        <div className="head">
          <div className="head-copy slim">
            <span className="rib cap rv">{site.info.kicker}</span>
            <Titolo id="info-title" className="display rv">
              {site.info.title}
            </Titolo>
          </div>
          <Faro />
        </div>
        <CosaDelGiorno variant="breve" />
        <div className="info-grid">
          <div className="info-orari">
            <HoursTable iniziale={settimana} />
            <OrariFeste iniziale={scheda} />
          </div>
          <div className="rv contacts">
            <div>
              <div className="contact-label">{site.info.phoneLabel}</div>
              <a className="phone-link" href={site.phone.tel}>
                {site.phone.display}
              </a>
              <div className="contact-actions">
                <a className="pill btn-solid" href={site.phone.tel}>
                  Chiama
                </a>
                <a className="pill btn-ghost" href={whatsappLink("Ciao, vorrei prenotare un tavolo.")}>
                  Scrivi su WhatsApp
                </a>
              </div>
            </div>
            <div>
              <div className="contact-label">{site.info.whereLabel}</div>
              <address>
                <a className="address-link" href={site.hasMap}>
                  {site.addressFull}
                </a>
              </address>
              <div className="contact-actions">
                <a className="pill btn-solid" href={site.mapsUrl}>
                  Indicazioni
                </a>
                <a className="pill btn-ghost" href={site.reviewUrl}>
                  Lasciaci una recensione
                </a>
              </div>
            </div>
            <div>
              <div className="contact-label">{site.info.socialLabel}</div>
              <a className="ig-link" href={site.instagram.url}>
                {site.instagram.handle}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
