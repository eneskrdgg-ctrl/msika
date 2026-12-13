import { notFound } from "next/navigation";
import Landing, { landingData, landingMeta } from "@/components/Landing";
import { townFromSlug } from "@/lib/seo";

export const revalidate = 600;

export async function generateMetadata({ params }) {
  const { place } = await params;
  const town = townFromSlug(place);
  if (town === null) return {};
  const d = await landingData(town, "");
  return landingMeta(town, "", d.total);
}

export default async function TownPage({ params }) {
  const { place } = await params;
  const town = townFromSlug(place);
  if (town === null) notFound();
  const d = await landingData(town, "");
  return <Landing town={town} cat="" {...d} />;
}
