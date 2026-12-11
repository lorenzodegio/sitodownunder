import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DM_Sans, Instrument_Serif, Rokkitt } from "next/font/google";
import { caveat } from "@/components/duc-font";
import { site } from "@/content/site";
import { leggiStagione } from "@/data/stagioni";
import { themeStyle } from "@/data/theme";
import { indexingEnabled, siteUrl } from "@/lib/site-url";
import { activeSeason } from "@/lib/season";
import { Analytics } from "@vercel/analytics/next";
import { JsonLd } from "@/components/JsonLd";
import { NeveCaduta } from "@/components/NeveCaduta";
import { loadPublicPhotos, loadSlotArchivio, slotPubblicati } from "@/lib/blob-archive";
import { restaurantJsonLd } from "@/lib/jsonld";
import { PausaAnimazioni } from "@/components/PausaAnimazioni";
import { faseDecorazione } from "@/lib/season";
import "./globals.css";

const rokkitt = Rokkitt({
  subsets: ["latin"],
  weight: ["300", "500", "700", "800", "900"],
  style: ["normal"],
  variable: "--font-rokkitt",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal"],
  variable: "--font-dm",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: site.meta.title,
    template: "%s · Down Under Cafè Vanzago",
  },
  description: site.meta.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: site.meta.title,
    description: site.meta.description,
    locale: "it_IT",
    type: "website",
    siteName: site.name,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: site.meta.title,
    description: site.meta.description,
  },
  robots: indexingEnabled()
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const season = await activeSeason();
  const stagione = leggiStagione(season);
  const fase = await faseDecorazione();
  const [photos, slots] = await Promise.all([loadPublicPhotos(), loadSlotArchivio()]);
  return (
    <html
      lang="it"
      data-season={stagione ? season ?? undefined : undefined}
      data-fase={fase ?? undefined}
      style={themeStyle(stagione)}
      className={`${rokkitt.variable} ${instrumentSerif.variable} ${dmSans.variable} ${caveat.variable}`}
    >
      <body>
        <JsonLd data={restaurantJsonLd(photos, slotPubblicati(slots))} />
        {children}
        {stagione?.decorazioni.tipo === "neve" ? <NeveCaduta /> : null}
        <PausaAnimazioni />
        <Analytics />
      </body>
    </html>
  );
}
