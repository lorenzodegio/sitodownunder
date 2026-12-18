import { homeFaq, type Faq } from "@/data/faq";
import { natale } from "@/data/natale";
import { showGarden } from "@/data/flags";
import { eccezioniSchema } from "@/data/chiusure";
import { areaServed, hours, locale, schemaDays } from "@/data/locale";
import { aperitivoNatale, eventiAttivi, ID_APERITIVO_NATALE } from "@/data/eventi";
import type { FotoSection, PublicPhoto } from "@/lib/archivio-shared";
import { FOTO_SECTIONS, urlMediaSlot } from "@/lib/archivio-shared";
import type { SlotRecord } from "@/lib/slot-types";
import { absoluteUrl, siteUrl } from "@/lib/site-url";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function clock(total: number): string {
  const minutes = total % 1440;
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

function openingHoursSpecification() {
  if (!hours) return [];
  return hours.flatMap((ranges, day) =>
    ranges.map(([start, end]) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: schemaDays[day],
      opens: clock(start),
      closes: clock(end),
    })),
  );
}

function specialOpeningHoursSpecification(now = new Date()) {
  return eccezioniSchema(now).flatMap((eccezione) => {
    const validita = { validFrom: eccezione.dal, validTo: eccezione.al };
    if (eccezione.ranges.length === 0) {
      return [{ "@type": "OpeningHoursSpecification", ...validita, opens: "00:00", closes: "00:00" }];
    }
    return eccezione.ranges.map(([start, end]) => ({
      "@type": "OpeningHoursSpecification",
      ...validita,
      opens: clock(start),
      closes: clock(end),
    }));
  });
}

function faqNode(faqs: readonly Faq[], id: string) {
  return {
    "@type": "FAQPage",
    "@id": id,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
}

export function restaurantNode(photos: Record<FotoSection, PublicPhoto[]>, slots: SlotRecord[] = []) {
  const images: (string | Record<string, unknown>)[] = [absoluteUrl("/murales/logo-scudo.png")];
  if (slots.length) {
    for (const slot of slots) {
      images.push({
        "@type": "ImageObject",
        contentUrl: absoluteUrl(urlMediaSlot(slot.pathname, slot.url)),
        name: slot.piatto,
        description: slot.descrizione,
        ...(slot.width ? { width: slot.width } : {}),
        ...(slot.height ? { height: slot.height } : {}),
      });
    }
  } else {
    const sections = showGarden ? FOTO_SECTIONS : FOTO_SECTIONS.filter((section) => section !== "garden");
    for (const section of sections) {
      for (const photo of photos[section]) {
        if (images.length >= 4) break;
        images.push(photo.src);
      }
    }
  }

  const speciali = hours ? specialOpeningHoursSpecification() : [];

  return {
    "@type": ["Restaurant", "BarOrPub"],
    "@id": `${siteUrl()}/#ristorante`,
    name: locale.name,
    legalName: locale.legalName,
    vatID: `IT${locale.vat}`,
    url: siteUrl(),
    image: images,
    logo: absoluteUrl("/murales/logo-scudo.png"),
    telephone: locale.phoneE164,
    address: {
      "@type": "PostalAddress",
      streetAddress: locale.streetAddress,
      postalCode: locale.postalCode,
      addressLocality: locale.addressLocality,
      addressRegion: locale.addressRegion,
      addressCountry: locale.addressCountry,
    },
    servesCuisine: ["Hamburger", "Pizza", "Italiana", "Cucina lombarda"],
    acceptsReservations: true,
    menu: absoluteUrl("/menu"),
    hasMap: locale.hasMap,
    ...(hours ? { openingHoursSpecification: openingHoursSpecification() } : {}),
    ...(speciali.length ? { specialOpeningHoursSpecification: speciali } : {}),
    sameAs: [locale.instagram],
    areaServed: areaServed.map((area) => ({ "@type": area.type, name: area.name })),
  };
}

export function aperitivoNataleEvent(now = new Date()) {
  const evento = aperitivoNatale(now);
  if (!evento) return null;
  const [inizio, fine] = evento.orario.split("–");
  const giorno = evento.next.data;
  return {
    "@type": "Event",
    "@id": `${siteUrl()}/eventi#${evento.id}`,
    name: evento.titolo,
    startDate: `${giorno}T${inizio}:00+01:00`,
    endDate: `${giorno}T${fine}:00+01:00`,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    description: evento.descrizione,
    location: { "@id": `${siteUrl()}/#ristorante` },
    offers: {
      "@type": "Offer",
      price: evento.next.amount,
      priceCurrency: "EUR",
      url: `${siteUrl()}/eventi#${evento.id}`,
    },
  };
}

function martediEvents(photos: Record<FotoSection, PublicPhoto[]>) {
  return eventiAttivi()
    .filter((evento) => evento.id !== ID_APERITIVO_NATALE)
    .flatMap((evento) =>
    evento.date.map((day, index) => {
      const photo = day.foto || photos.martedi[index]?.src;
      return {
        "@type": "Event",
        "@id": `${siteUrl()}/eventi#${evento.id}-${day.data}`,
        name: `${evento.titolo}: ${day.piatto}`,
        startDate: day.data,
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        eventStatus: "https://schema.org/EventScheduled",
        description: evento.descrizione,
        ...(photo ? { image: photo.startsWith("http") ? photo : absoluteUrl(photo) } : {}),
        location: {
          "@type": "Place",
          name: locale.name,
          address: {
            "@type": "PostalAddress",
            streetAddress: locale.streetAddress,
            postalCode: locale.postalCode,
            addressLocality: locale.addressLocality,
            addressRegion: locale.addressRegion,
            addressCountry: locale.addressCountry,
          },
        },
        organizer: { "@id": `${siteUrl()}/#ristorante` },
        offers: {
          "@type": "Offer",
          price: day.amount,
          priceCurrency: "EUR",
          availability: "https://schema.org/LimitedAvailability",
          url: `${siteUrl()}/eventi#prossimamente`,
        },
      };
    }),
  );
}

/** Il solo nodo Restaurant del sito: sta nel layout, tutte le pagine lo hanno. */
export function restaurantJsonLd(photos: Record<FotoSection, PublicPhoto[]>, slots: SlotRecord[] = []) {
  return { "@context": "https://schema.org", ...restaurantNode(photos, slots) };
}

export function eventiJsonLd(photos: Record<FotoSection, PublicPhoto[]>) {
  const aperitivo = aperitivoNataleEvent();
  return {
    "@context": "https://schema.org",
    "@graph": [breadcrumb("Eventi e aperitivi", "/eventi"), ...martediEvents(photos), ...(aperitivo ? [aperitivo] : [])],
  };
}

/** FAQPage sta solo qui. */
export function infoJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [breadcrumb("Info e orari", "/info")],
  };
}

export function contattiJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [breadcrumb("Contatti", "/contatti"), faqNode(homeFaq, `${siteUrl()}/contatti#faq`)],
  };
}

export function pranzoJsonLd() {
  return { "@context": "https://schema.org", "@graph": [breadcrumb("Pranzo", "/pranzo")] };
}

export function breadcrumb(name: string, path: string) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl()}/` },
      { "@type": "ListItem", position: 2, name, item: absoluteUrl(path) },
    ],
  };
}

export function localJsonLd(page: { h1: string; slug: string; faq: readonly Faq[] }) {
  return {
    "@context": "https://schema.org",
    "@graph": [breadcrumb(page.h1, `/${page.slug}`), faqNode(page.faq, `${siteUrl()}/${page.slug}#faq`)],
  };
}

export function nataleJsonLd() {
  const aperitivo = aperitivoNataleEvent();
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumb("Cene di Natale", "/cene-di-natale"),
      ...(aperitivo ? [aperitivo] : []),
      ...natale.proposte.map((proposta) => ({
        "@type": "Offer",
        name: proposta.nome,
        description: proposta.frase,
        price: proposta.prezzo,
        priceCurrency: "EUR",
        availabilityEnds: "2026-12-31",
        url: absoluteUrl("/cene-di-natale"),
        offeredBy: { "@id": `${siteUrl()}/#ristorante` },
      })),
    ],
  };
}

export function menuJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [breadcrumb("Menù", "/menu")],
  };
}
