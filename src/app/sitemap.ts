import type { MetadataRoute } from "next";
import { liveCities, multiCity } from "@/content/cities";
import { guideBase, guidesFor } from "@/content/guides";
import { site } from "@/content/site";
import { getFarms } from "@/lib/farms/server";
import { getListings } from "@/lib/listings/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [published, listings] = await Promise.all([getFarms(), getListings()]);
  return [
    { url: site.url, changeFrequency: "weekly", priority: 1 },
    ...(site.launched ? liveCities : []).map((c) => ({ url: `${site.url}/${c.slug}`, changeFrequency: "daily" as const, priority: 0.9 })),
    ...(site.launched ? published : []).map((f) => ({ url: `${site.url}/${f.city}/${f.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${site.url}/farmhouses`, changeFrequency: "daily", priority: 0.9 },
    ...listings.map((l) => ({ url: `${site.url}/farmhouses/${l.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...liveCities.flatMap((c) => [
      { url: `${site.url}${guideBase(c.slug)}`, changeFrequency: "weekly" as const, priority: 0.9 },
      ...guidesFor(c.slug).map((g) => ({ url: `${site.url}${guideBase(c.slug)}/${g.slug}`, changeFrequency: "monthly" as const, priority: g.kind === "occasion" ? 0.8 : 0.7 })),
    ]),
    ...(multiCity ? liveCities.map((c) => ({ url: `${site.url}/${c.slug}/farmhouses`, changeFrequency: "daily" as const, priority: 0.8 })) : []),
    { url: `${site.url}/list-your-farmhouse`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${site.url}/policies`, changeFrequency: "monthly", priority: 0.4 },
  ];
}
