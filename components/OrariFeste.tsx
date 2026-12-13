"use client";

import { useEffect, useState } from "react";
import { schedaFeste, type VoceFeste } from "@/data/chiusure";
import { whatsappLink } from "@/lib/whatsapp";

const messaggio = "Ciao, vorrei prenotare un tavolo.";

function uguali(a: readonly VoceFeste[] | null, b: readonly VoceFeste[] | null): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function OrariFeste({ iniziale }: { iniziale: readonly VoceFeste[] | null }) {
  const [voci, setVoci] = useState<readonly VoceFeste[] | null>(iniziale);

  useEffect(() => {
    const update = () => {
      const next = schedaFeste();
      setVoci((prev) => (uguali(prev, next) ? prev : next));
    };
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);

  if (!voci) return null;

  return (
    <div id="orari-feste" className="feste-scheda">
      <div className="feste-mano">Natale a bordo</div>
      <h3 className="feste-titolo">Orari delle feste</h3>
      <div>
        {voci.map((voce) => (
          <div key={voce.titolo} className="feste-voce">
            <div>
              <strong>{voce.titolo}</strong>
              <div className="feste-nota">{voce.nota}</div>
            </div>
            <span className={`feste-timbro is-${voce.tono}`}>{voce.timbro}</span>
          </div>
        ))}
      </div>
      <a className="feste-wa" href={whatsappLink(messaggio)}>
        Prenota prima che si salpi · WhatsApp →
      </a>
    </div>
  );
}
