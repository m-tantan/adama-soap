// Cafés and shops shown on the home page, in the list and on the map.
// To add a partner, copy an entry and fill it in. For lat and lon, right-click the
// place in Google Maps: the two numbers at the top are lat, lon.
// A place outside the map area (mapArea below) needs a new map:
//   change mapArea, then run  node scripts/generate-partner-map.mjs

export interface PartnerLocation {
  address: string;
  lat: number;
  lon: number;
}

export interface Partner {
  name: string;
  type: "cafe" | "shop";
  href: string;
  linkLabel: string;
  locations: PartnerLocation[];
}

/** The part of Munich drawn in public/images/partner-map.svg. */
export const mapArea = { west: 11.5485, east: 11.6135, south: 48.1135, north: 48.146 };

export const partners: Partner[] = [
  {
    name: "Cafe Faber",
    type: "cafe",
    href: "https://www.instagram.com/cafefaber_/",
    linkLabel: "@cafefaber_",
    locations: [{ address: "Zeppelinstraße 5, 81541 München", lat: 48.12511, lon: 11.58064 }],
  },
  {
    name: "Café Blá",
    type: "cafe",
    href: "https://www.cafebla.de/",
    linkLabel: "cafebla.de",
    locations: [{ address: "Lilienstraße 34, 81669 München", lat: 48.12932, lon: 11.58632 }],
  },
  {
    name: "MARI",
    type: "cafe",
    href: "https://www.instagram.com/marigoldmarie2024/",
    linkLabel: "@marigoldmarie2024",
    locations: [{ address: "Adlzreiterstraße 36, 80337 München", lat: 48.12478, lon: 11.5556 }],
  },
  {
    name: "Pâtisserie | Café Dukatz",
    type: "cafe",
    href: "https://www.dukatz.de/",
    linkLabel: "dukatz.de",
    locations: [
      { address: "Klenzestraße 69, 80469 München", lat: 48.12848, lon: 11.57113 },
      { address: "St.-Anna-Straße 11, 80538 München", lat: 48.13946, lon: 11.58681 },
    ],
  },
  {
    name: "ALRIGHTY Roastery & Coffee Shop",
    type: "cafe",
    href: "https://alrighty.coffee/",
    linkLabel: "alrighty.coffee",
    locations: [{ address: "Speicherstraße 28, 81671 München", lat: 48.12322, lon: 11.60661 }],
  },
  {
    name: "Poppi Farmer",
    type: "cafe",
    href: "https://www.poppifarmer.de/",
    linkLabel: "poppifarmer.de",
    locations: [{ address: "St.-Bonifatius-Straße 1, 81541 München", lat: 48.11962, lon: 11.58274 }],
  },
  {
    name: "abgefüllt & unverpackt",
    type: "shop",
    href: "https://www.aundu.net/",
    linkLabel: "aundu.net",
    locations: [{ address: "Fraunhoferstraße 23, 80469 München", lat: 48.12971, lon: 11.57395 }],
  },
  {
    name: "Buch & Bohne",
    type: "shop",
    href: "http://www.buchbohne.de/",
    linkLabel: "buchbohne.de",
    locations: [{ address: "Kapuzinerplatz 4, 80337 München", lat: 48.12676, lon: 11.55826 }],
  },
];
