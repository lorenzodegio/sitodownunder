import type { Metadata } from "next";
import { Cucitura } from "@/components/Cucitura";
import { Info } from "@/components/Info";
import { JsonLd } from "@/components/JsonLd";
import { SiteFrame } from "@/components/SiteFrame";
import { Zona } from "@/components/Zona";
import { locale } from "@/data/locale";
import { contattiJsonLd } from "@/lib/jsonld";

const title = "Contatti e come arrivare";
const description =
  "Down Under Cafè, Via I Maggio 1, 20043 Vanzago (MI). Telefono 338 439 5727, WhatsApp, indicazioni da Rho, Pregnana e dalla Fiera.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/contatti" },
  openGraph: { title: `${title} · Down Under Cafè`, description, locale: "it_IT", type: "website", url: "/contatti" },
  twitter: { card: "summary_large_image", title: `${title} · Down Under Cafè`, description },
};

export const revalidate = 3600;

export default function ContattiPage() {
  return (
    <SiteFrame>
      <JsonLd data={contattiJsonLd()} />
      <Info livello="h1" />
      <section className="mappa" aria-label="Mappa">
        <a className="mappa-link" href={locale.hasMap}>
          <span className="mappa-pin" aria-hidden="true">
            <svg viewBox="0 0 40 40">
              <path d="M20 35s11-10 11-19a11 11 0 0 0-22 0c0 9 11 19 11 19z" />
              <circle cx="20" cy="16" r="4" />
            </svg>
          </span>
          <span className="mappa-testo">
            <strong>{locale.addressFull}</strong>
            <span>Apri la mappa su Google Maps →</span>
          </span>
        </a>
      </section>
      <Cucitura da="ink" a="fondo" motivo="mare" />
      <Zona />
    </SiteFrame>
  );
}
