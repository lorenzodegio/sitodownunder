import type { Metadata } from "next";
import { Eventi } from "@/components/Eventi";
import { JsonLd } from "@/components/JsonLd";
import { Cucitura } from "@/components/Cucitura";
import { Prossimamente } from "@/components/Prossimamente";
import { SiteFrame } from "@/components/SiteFrame";
import { loadPublicPhotos } from "@/lib/blob-archive";
import { eventiJsonLd } from "@/lib/jsonld";
import { loadSlotVista } from "@/lib/slot-vista";

const title = "Eventi, aperitivi e feste private a Vanzago";
const description =
  "Aperitivo della domenica 18:00–20:00 da 13€, le date in calendario, i martedì della nonna e le feste private: compleanni, lauree, cene aziendali.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/eventi" },
  openGraph: { title: `${title} · Down Under Cafè`, description, locale: "it_IT", type: "website", url: "/eventi" },
  twitter: { card: "summary_large_image", title: `${title} · Down Under Cafè`, description },
};

export const revalidate = 3600;

export default async function EventiPage() {
  const [photos, vista] = await Promise.all([loadPublicPhotos(), loadSlotVista()]);

  return (
    <SiteFrame>
      <JsonLd data={eventiJsonLd(photos)} />
      <header className="pagina-testa pagina-testa-scura">
        <span className="rib cap">eventi e aperitivi</span>
        <h1 className="display">Dalla Terra all’aperitivo.</h1>
      </header>
      <Prossimamente photos={photos.martedi} vista={vista} />
      <Cucitura da="ink" a="fondo" motivo="mare" />
      <Eventi capitoloVisibile={false} />
    </SiteFrame>
  );
}
