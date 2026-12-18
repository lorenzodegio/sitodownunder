import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CeneNatale } from "@/components/CeneNatale";
import { GalleriaAlbero } from "@/components/FotoNatale";
import { JsonLd } from "@/components/JsonLd";
import { SiteFrame } from "@/components/SiteFrame";
import { natale } from "@/data/natale";
import { nataleJsonLd } from "@/lib/jsonld";
import { nataleAttivo } from "@/lib/natale";
import { fotoAlbero, loadSlotVista } from "@/lib/slot-vista";

const title = "Cene di Natale aziendali e tra amici · Down Under Cafè Vanzago";
const description = `Tre menù per gruppi: ${natale.proposte.map((proposta) => `${proposta.nome} ${proposta.prezzo}€`).join(", ")}. Per almeno 10 persone, tutto dicembre.`;

export function generateMetadata(): Metadata {
  if (!nataleAttivo()) return { robots: { index: false, follow: false } };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/cene-di-natale" },
    openGraph: {
      title,
      description,
      locale: "it_IT",
      type: "website",
      url: "/cene-di-natale",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function CeneDiNatalePage() {
  if (!nataleAttivo()) notFound();
  const vista = await loadSlotVista();
  const albero = fotoAlbero(vista.items);

  return (
    <SiteFrame fineScura={albero.length === 0}>
      <JsonLd data={nataleJsonLd()} />
      <CeneNatale albero={albero[0] ?? null} livello="h1" />
      <GalleriaAlbero foto={albero} />
    </SiteFrame>
  );
}
