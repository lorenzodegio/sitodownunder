import Link from "next/link";
import { SlotFrame } from "@/components/SlotFrame";
import { site } from "@/content/site";
import type { SlotVista } from "@/lib/slot-types";

/** Le tre voci in cima al menù, con le frasi di oggi. La foto è lo scatto principale del burger. */
export function LaProposta({ vista }: { vista: SlotVista }) {
  const voci = site.menu.items.slice(0, 3);
  const fotoId = vista.items["14"] ? "14" : vista.items["18"] ? "18" : "14";

  return (
    <section className="proposta" aria-labelledby="proposta-title">
      <div className="proposta-wrap">
        <div className="proposta-testo">
          <span className="rib cap">la nostra proposta</span>
          <h2 id="proposta-title" className="display">
            {"Ventimila burger sotto\u00a0i\u00a0mari."}
          </h2>
          <ul className="proposta-voci">
            {voci.map((voce) => (
              <li key={voce.name}>
                <h3>{voce.name}</h3>
                <p>{voce.text}</p>
              </li>
            ))}
          </ul>
          <Link className="pill btn-ink" href="/menu">
            Guarda il menù
          </Link>
        </div>
        <div className="proposta-foto">
          <SlotFrame
            id={fotoId}
            record={vista.items[fotoId] ?? null}
            indicazioni={vista.indicazioni}
            sizes="(max-width: 860px) 92vw, 520px"
            adatta
          />
        </div>
      </div>
    </section>
  );
}
