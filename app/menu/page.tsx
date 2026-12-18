import type { Metadata } from "next";
import { Cucitura } from "@/components/Cucitura";
import { JsonLd } from "@/components/JsonLd";
import { Menu } from "@/components/Menu";
import { NovitaCapitolo } from "@/components/NovitaCapitolo";
import { SiteFrame } from "@/components/SiteFrame";
import { menuJsonLd } from "@/lib/jsonld";
import { loadSlotVista } from "@/lib/slot-vista";

const description =
  "Il menù del Down Under Cafè a Vanzago: burger, pizze, carne, specialità, dolci, cocktail, vini e birre. Il PDF si scarica in cima alla pagina, con le novità del mese.";

export const metadata: Metadata = {
  title: "Menù",
  description,
  alternates: { canonical: "/menu" },
  openGraph: {
    title: "Menù · Down Under Cafè Vanzago",
    description,
    locale: "it_IT",
    type: "website",
    url: "/menu",
  },
  twitter: {
    card: "summary_large_image",
    title: "Menù · Down Under Cafè Vanzago",
    description,
  },
};

export const revalidate = 3600;

export default async function MenuPage() {
  const vista = await loadSlotVista();

  return (
    <SiteFrame>
      <JsonLd data={menuJsonLd()} />
      <Menu vista={vista} livello="h1" />
      <Cucitura da="ink" a="fondo" motivo="mare" />
      <NovitaCapitolo vista={vista} />
    </SiteFrame>
  );
}
