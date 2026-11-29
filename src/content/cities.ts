import type { City } from "./types";

/**
 * Cities and their areas. Every page, form and map reads from this list.
 *
 * To open a new city: add its areas (with drive times from its centre) and set
 * `live: true`. Its directory, guide pages (/farmhouse-in-<city>), sitemap entries
 * and city pickers all follow from this list.
 * Coordinates are approximate area centres used for the stylised map.
 */
export const cities: City[] = [
  {
    slug: "bhopal",
    name: "Bhopal",
    state: "Madhya Pradesh",
    live: true,
    tagline: "Lakes, forest edges and wide open farms, all within an hour of New Market.",
    centre: { name: "New Market", lat: 23.2335, lng: 77.4005 },
    mapBounds: { minLat: 23.11, maxLat: 23.31, minLng: 77.27, maxLng: 77.56 },
    areas: [
      { slug: "kerwa", name: "Kerwa", blurb: "Forest edges and the dam reservoir. Cool evenings, quiet roads.", lat: 23.168, lng: 77.338, kmFromCentre: 16, driveTime: "35 min" },
      { slug: "kolar-road", name: "Kolar Road", blurb: "Easy to reach from the city, plenty of space for big parties.", lat: 23.158, lng: 77.418, kmFromCentre: 12, driveTime: "30 min" },
      { slug: "bhadbhada", name: "Bhadbhada", blurb: "Close to the Upper Lake. Sunsets over the water.", lat: 23.214, lng: 77.365, kmFromCentre: 8, driveTime: "20 min" },
      { slug: "neelbad", name: "Neelbad & Sehore Road", blurb: "Mango orchards and farm lanes on the western side.", lat: 23.205, lng: 77.31, kmFromCentre: 13, driveTime: "30 min" },
      { slug: "bhojpur-road", name: "Bhojpur Road", blurb: "Open fields towards the old Bhojpur temple. Big skies.", lat: 23.142, lng: 77.515, kmFromCentre: 20, driveTime: "40 min" },
      { slug: "raisen-road", name: "Raisen Road", blurb: "Green belts on the eastern edge, good for weddings.", lat: 23.278, lng: 77.5, kmFromCentre: 14, driveTime: "30 min" },
      { slug: "berasia-road", name: "Berasia Road & Airport", blurb: "Quiet farms north of the city, out past the airport and along Berasia Road.", lat: 23.296, lng: 77.372, kmFromCentre: 15, driveTime: "35 min" },
      { slug: "indore-road", name: "Indore Road & Bhauri", blurb: "Farms off the Indore highway around Phanda and Bhauri, on the western edge.", lat: 23.255, lng: 77.286, kmFromCentre: 18, driveTime: "35 min" },
    ],
  },
  {
    slug: "indore",
    name: "Indore",
    state: "Madhya Pradesh",
    live: false,
    tagline: "Coming soon.",
    centre: { name: "Rajwada", lat: 22.7196, lng: 75.8577 },
    areas: [],
  },
];

export const liveCities = cities.filter((c) => c.live);
/** The city used when nothing else says which (first live city). */
export const defaultCity = liveCities[0]?.slug ?? cities[0].slug;
/** True once more than one city is live: city pickers and city labels show up. */
export const multiCity = liveCities.length > 1;
/** "Bhopal", "Bhopal & Indore", "Bhopal, Indore & Jabalpur" — for brand-wide copy. */
export const liveCityNames = (() => {
  const n = liveCities.map((c) => c.name);
  return n.length <= 1 ? (n[0] ?? "") : `${n.slice(0, -1).join(", ")} & ${n[n.length - 1]}`;
})();
export const getCity = (slug: string) => cities.find((c) => c.slug === slug);
/** Map frame for a city: its own bounds, or a padded box around its centre and areas. */
export function mapBoundsFor(c: City) {
  if (c.mapBounds) return c.mapBounds;
  const pts = [c.centre, ...c.areas];
  const lats = pts.map((p) => p.lat);
  const lngs = pts.map((p) => p.lng);
  const pad = 0.03;
  return { minLat: Math.min(...lats) - pad, maxLat: Math.max(...lats) + pad, minLng: Math.min(...lngs) - pad, maxLng: Math.max(...lngs) + pad };
}
export const getArea = (city: string, area: string) => getCity(city)?.areas.find((a) => a.slug === area);
