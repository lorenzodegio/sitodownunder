"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { whatsappLink } from "@/lib/whatsapp";

/**
 * Barra in basso, solo su smartphone: due azioni, stesso stile.
 * Si nasconde quando i pulsanti della hero sono a vista e quando il menu è aperto (CSS su html.menu-aperto).
 */
export function CallBar() {
  const [nascosta, setNascosta] = useState(false);

  useEffect(() => {
    const azioni = document.querySelector(".hero-actions");
    if (!azioni || !("IntersectionObserver" in window)) return;
    const osservatore = new IntersectionObserver(([voce]) => setNascosta(voce.isIntersecting), { threshold: 0.2 });
    osservatore.observe(azioni);
    return () => osservatore.disconnect();
  }, []);

  return (
    <nav className={nascosta ? "callbar is-nascosta" : "callbar"} aria-label="Azioni rapide" aria-hidden={nascosta || undefined} inert={nascosta || undefined}>
      <a className="callbar-azione" href={site.phone.tel}>
        {site.callbar.call}
      </a>
      <a className="callbar-azione" href={whatsappLink("Ciao, vorrei prenotare un tavolo.")}>
        Prenota su WhatsApp
      </a>
    </nav>
  );
}
