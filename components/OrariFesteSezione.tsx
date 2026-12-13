import { OrariFeste } from "@/components/OrariFeste";
import { schedaFeste } from "@/data/chiusure";

export function OrariFesteSezione() {
  const scheda = schedaFeste();
  if (!scheda) return null;
  return (
    <section className="feste-sezione" aria-label="Orari delle feste">
      <div className="feste-sezione-wrap">
        <OrariFeste iniziale={scheda} />
      </div>
    </section>
  );
}
