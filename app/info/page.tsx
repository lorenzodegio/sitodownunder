import type { Metadata } from "next";
import { InfoOrari } from "@/components/InfoOrari";
import { JsonLd } from "@/components/JsonLd";
import { SiteFrame } from "@/components/SiteFrame";
import { infoJsonLd } from "@/lib/jsonld";

const title = "Info e orari";
const description =
  "Gli orari del Down Under Cafè a Vanzago, giorno per giorno, e le chiusure delle feste. Pranzo dal lunedì al venerdì, cena dal martedì alla domenica.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/info" },
  openGraph: { title: `${title} · Down Under Cafè`, description, locale: "it_IT", type: "website", url: "/info" },
  twitter: { card: "summary_large_image", title: `${title} · Down Under Cafè`, description },
};

export const revalidate = 3600;

export default function InfoPage() {
  return (
    <SiteFrame fineScura>
      <JsonLd data={infoJsonLd()} />
      <InfoOrari />
    </SiteFrame>
  );
}
