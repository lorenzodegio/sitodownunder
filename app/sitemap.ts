import type { MetadataRoute } from "next";
import { pagineLocali } from "@/data/pagine-locali";
import { urlMediaSlot } from "@/lib/archivio-shared";
import { loadSlotArchivio, slotPubblicati } from "@/lib/blob-archive";
import { nataleAttivo } from "@/lib/natale";
import { absoluteUrl, siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  let images: string[] = [];
  try {
    images = slotPubblicati(await loadSlotArchivio()).map((slot) => absoluteUrl(urlMediaSlot(slot.pathname, slot.url)));
  } catch {
    images = [];
  }
  const pages = ["/", "/menu", "/pranzo", "/eventi", "/info", "/contatti", ...pagineLocali.map((page) => `/${page.slug}`)];
  if (nataleAttivo()) pages.push("/cene-di-natale");
  return pages.map((path) => ({
    url: `${siteUrl()}${path === "/" ? "/" : path}`,
    lastModified,
    ...(path === "/" && images.length ? { images } : {}),
  }));
}
