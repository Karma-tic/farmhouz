import { notFound } from "next/navigation";
import { GuideHub, hubMetadata } from "@/components/guides/GuidePages";
import { getCity, liveCities } from "@/content/cities";

/**
 * Guide hub for every live city. Served at /farmhouse-in-<city> through a rewrite
 * in next.config.ts — that is the public address; /guides/… is internal.
 */
export function generateStaticParams() {
  return liveCities.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[city]">) {
  const { city } = await params;
  return getCity(city)?.live ? hubMetadata(city) : {};
}

export default async function Page({ params }: PageProps<"/guides/[city]">) {
  const { city } = await params;
  if (!getCity(city)?.live) notFound();
  return <GuideHub city={city} />;
}
