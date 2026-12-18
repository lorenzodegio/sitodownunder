import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { Pranzo } from "@/components/Pranzo";
import { SiteFrame } from "@/components/SiteFrame";
import { pranzoJsonLd } from "@/lib/jsonld";

const title = "Pranzo di lavoro a Vanzago, in 60 minuti";
const description =
  "Il menù del pranzo della settimana, dal lunedì al venerdì 11:30–15:00. Primo + secondo con contorno da 14€, primi e secondi da 7€. Anche da asporto.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/pranzo" },
  openGraph: { title: `${title} · Down Under Cafè`, description, locale: "it_IT", type: "website", url: "/pranzo" },
  twitter: { card: "summary_large_image", title: `${title} · Down Under Cafè`, description },
};

export const revalidate = 3600;

export default function PranzoPage() {
  return (
    <SiteFrame fineScura>
      <JsonLd data={pranzoJsonLd()} />
      <Pranzo livello="h1" />
    </SiteFrame>
  );
}
