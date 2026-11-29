import { notFound } from "next/navigation";
import { GuideTopic, topicMetadata, topicParams } from "@/components/guides/GuidePages";
import { getCity, liveCities } from "@/content/cities";

/** One occasion or area guide, served at /farmhouse-in-<city>/<topic> (rewrite in next.config.ts). */
export function generateStaticParams() {
  return liveCities.flatMap((c) => topicParams(c.slug).map((t) => ({ city: c.slug, ...t })));
}

export async function generateMetadata({ params }: PageProps<"/guides/[city]/[topic]">) {
  const { city, topic } = await params;
  return getCity(city)?.live ? topicMetadata(city, topic) : {};
}

export default async function Page({ params }: PageProps<"/guides/[city]/[topic]">) {
  const { city, topic } = await params;
  if (!getCity(city)?.live) notFound();
  return <GuideTopic city={city} topic={topic} />;
}
