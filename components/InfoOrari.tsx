import { CosaDelGiorno } from "@/components/CosaDelGiorno";
import { Faro } from "@/components/Faro";
import { HoursTable } from "@/components/HoursTable";
import { OrariFeste } from "@/components/OrariFeste";
import { schedaFeste, settimanaOre } from "@/data/chiusure";

/** Orari di sempre e, quando ci sono, quelli delle feste: tutto in un posto. */
export function InfoOrari() {
  const settimana = settimanaOre();
  const scheda = schedaFeste();

  return (
    <section id="orari" className="section section-sea info-orari-pagina" aria-labelledby="orari-title">
      <div className="wrap">
        <div className="head">
          <div className="head-copy slim">
            <span className="rib cap rv">info e orari · il taccuino di Fogg</span>
            <h1 id="orari-title" className="display rv">
              Puntuali come Fogg.
            </h1>
          </div>
          <Faro />
        </div>
        <CosaDelGiorno variant="breve" />
        <div className={scheda ? "info-orari-griglia" : "info-orari-griglia is-sola"}>
          <HoursTable iniziale={settimana} />
          {scheda ? <OrariFeste iniziale={scheda} /> : null}
        </div>
      </div>
    </section>
  );
}
