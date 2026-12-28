export type SiteStat = {
  value: string;
  label: string;
};

export type SiteParagraph = {
  lead: string;
  body: string;
};

export type SiteCardItem = {
  title: string;
  description: string;
};

export type SitePhone = {
  display: string;
  href: string;
};

export type SiteContent = {
  hero: {
    badge: string;
    title: string;
    location: string;
    price: string;
    subtitle: string;
  };
  stats: SiteStat[];
  description: {
    heading: string;
    paragraphs: SiteParagraph[];
  };
  layout: {
    heading: string;
    items: SiteCardItem[];
  };
  galleryHeading: string;
  features: {
    heading: string;
    items: SiteCardItem[];
  };
  technical: {
    heading: string;
    leftTitle: string;
    leftItems: string[];
    rightTitle: string;
    rightItems: string[];
  };
  contact: {
    heading: string;
    subtitle: string;
    phones: SitePhone[];
    email: string;
  };
  footerText: string;
};

export const defaultSiteContent: SiteContent = {
  hero: {
    badge: "Na Sprzedaż",
    title: "Dom z potencjałem w sercu Beskidu Wyspowego",
    location: "Piekiełko, k. Limanowej",
    price: "650 000 zł",
    subtitle: "Idealne dla dużej rodziny, dwóch pokoleń lub na agroturystykę",
  },
  stats: [
    { value: "6+", label: "Pokoi" },
    { value: "3", label: "Łazienki" },
    { value: "15", label: "Arów działki" },
    { value: "Lata 90", label: "Rok budowy" },
  ],
  description: {
    heading: "O nieruchomości",
    paragraphs: [
      {
        lead: "",
        body: "Marzysz o domu w otoczeniu gór, z dala od miejskiego zgiełku, a jednocześnie z doskonałym dojazdem do Krakowa, Nowego Sącza i Limanowej? Ta nieruchomość to idealna propozycja dla dużej rodziny, dwóch pokoleń lub osoby szukającej miejsca z potencjałem na agroturystykę. Poczuj spokój i ciesz się pięknymi widokami każdego dnia!",
      },
      {
        lead: "Wyjątkowa lokalizacja – baza wypadowa w góry:",
        body: "Idealne miejsce dla miłośników aktywnego wypoczynku. W zasięgu krótkiej przejażdżki znajdują się najpiękniejsze pasma górskie Małopolski – Mogielica (20 min), Turbacz (30 min), Jaworzyna (40 min). Jednocześnie świetna komunikacja: Limanowa 5 min, Nowy Sącz 30 min, Kraków 60 min. Dodatkowym atutem jest budowana trasa kolejowa, która połączy Limanową z Krakowem w około 45 minut.",
      },
      {
        lead: "Wygodny, świeżo odnowiony dojazd:",
        body: "Niedawno wyremontowano drogę dojazdową prowadzącą do naszej drogi wewnętrznej, a zaraz przy niej wykonano wybrukowany chodnik na całej długości – to duży komfort na co dzień dla pieszych i rodzin z dziećmi.",
      },
      {
        lead: "Przestronny dom po remontach:",
        body: "Solidny dom z lat 90-tych z nowym piecem gazowym, nowymi oknami 3-szybowymi na parterze, nowym tarasem wybrukowanym i nowymi stalowymi drzwiami wejściowymi. Przemyślany układ pomieszczeń na trzech kondygnacjach plus strych (~50 m²) z możliwością adaptacji.",
      },
    ],
  },
  layout: {
    heading: "Układ pomieszczeń",
    items: [
      {
        title: "Przyziemie (Poziom 0)",
        description:
          "Wyremontowana kuchnia i pokój, garaż oraz kotłownia z łazienką (do własnej aranżacji). Idealne na mieszkanie dla seniora, biuro lub wynajem.",
      },
      {
        title: "Piętro 1",
        description:
          "Dwa ustawne pokoje z balkonem, kuchnia i łazienka. Pomieszczenia odświeżone, gotowe do zamieszkania.",
      },
      {
        title: "Piętro 2",
        description: "Trzy pokoje oraz nowa, w pełni wyremontowana łazienka.",
      },
      {
        title: "Poddasze (Strych)",
        description:
          "Ok. 50 m² dodatkowej przestrzeni do adaptacji z ocieplonym dachem i stropem.",
      },
    ],
  },
  galleryHeading: "Galeria zdjęć",
  features: {
    heading: "Największe atuty",
    items: [
      { title: "Baza wypadowa w góry", description: "Mogielica 20 min, Turbacz 30 min" },
      { title: "Trzy kondygnacje", description: "Idealne dla dużej rodziny lub dwóch pokoleń" },
      { title: "Nowy piec gazowy", description: "Ekonomiczne ogrzewanie gazowe" },
      { title: "Działka 15 arów", description: "Ogrodzona z drzewami owocowymi" },
    ],
  },
  technical: {
    heading: "Dane techniczne",
    leftTitle: "Materiały i wykończenie:",
    leftItems: [
      "Pustak, ocieplony wełną mineralną",
      "Dach: blacha, ocieplony",
      "Nowy piec gazowy",
      "Nowe okna 3-szybowe (parter)",
      "Nowe drzwi stalowe (podwójne)",
      "Nowy wybrukowany taras",
    ],
    rightTitle: "Media i działka:",
    rightItems: [
      "Prąd (w tym siła)",
      "Gaz",
      "Wodociąg miejski",
      "Szambo",
      "Działka 15 arów",
      "Wyremontowany dojazd asfaltowy + 50 m utwardzony",
      "Wybrukowany chodnik wzdłuż całej drogi wewnętrznej",
    ],
  },
  contact: {
    heading: "Zainteresowany tą nieruchomością?",
    subtitle: "Skontaktuj się z nami, aby umówić się na oglądanie lub dowiedzieć się więcej.",
    phones: [
      { display: "603 608 067", href: "tel:+48603608067" },
      { display: "600 442 610", href: "tel:+48600442610" },
    ],
    email: "tmazurek@outlook.com",
  },
  footerText: "Ogłoszenie nieruchomości. Wszelkie prawa zastrzeżone.",
};

export function mergeSiteContent(partial: unknown): SiteContent {
  if (!partial || typeof partial !== "object") {
    return defaultSiteContent;
  }

  const raw = partial as Partial<SiteContent>;

  return {
    hero: { ...defaultSiteContent.hero, ...raw.hero },
    stats: Array.isArray(raw.stats) ? raw.stats : defaultSiteContent.stats,
    description: {
      heading: raw.description?.heading ?? defaultSiteContent.description.heading,
      paragraphs: Array.isArray(raw.description?.paragraphs)
        ? raw.description.paragraphs
        : defaultSiteContent.description.paragraphs,
    },
    layout: {
      heading: raw.layout?.heading ?? defaultSiteContent.layout.heading,
      items: Array.isArray(raw.layout?.items) ? raw.layout.items : defaultSiteContent.layout.items,
    },
    galleryHeading: raw.galleryHeading ?? defaultSiteContent.galleryHeading,
    features: {
      heading: raw.features?.heading ?? defaultSiteContent.features.heading,
      items: Array.isArray(raw.features?.items)
        ? raw.features.items
        : defaultSiteContent.features.items,
    },
    technical: {
      heading: raw.technical?.heading ?? defaultSiteContent.technical.heading,
      leftTitle: raw.technical?.leftTitle ?? defaultSiteContent.technical.leftTitle,
      leftItems: Array.isArray(raw.technical?.leftItems)
        ? raw.technical.leftItems
        : defaultSiteContent.technical.leftItems,
      rightTitle: raw.technical?.rightTitle ?? defaultSiteContent.technical.rightTitle,
      rightItems: Array.isArray(raw.technical?.rightItems)
        ? raw.technical.rightItems
        : defaultSiteContent.technical.rightItems,
    },
    contact: {
      heading: raw.contact?.heading ?? defaultSiteContent.contact.heading,
      subtitle: raw.contact?.subtitle ?? defaultSiteContent.contact.subtitle,
      phones: Array.isArray(raw.contact?.phones)
        ? raw.contact.phones
        : defaultSiteContent.contact.phones,
      email: raw.contact?.email ?? defaultSiteContent.contact.email,
    },
    footerText: raw.footerText ?? defaultSiteContent.footerText,
  };
}
