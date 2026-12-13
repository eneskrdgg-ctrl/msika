import { notFound } from "next/navigation";
import Landing, { landingData, landingMeta } from "@/components/Landing";
import { townFromSlug, catFromSlug } from "@/lib/seo";

export const revalidate = 600;

export async function generateMetadata({ params }) {
  const { place, cat: slug } = await params;
  const town = townFromSlug(place);
  const cat = catFromSlug(slug);
  if (town === null || !cat) return {};
  const d = await landingData(town, cat);
  return landingMeta(town, cat, d.total);
}

export default async function TownCategoryPage({ params }) {
  const { place, cat: slug } = await params;
  const town = townFromSlug(place);
  const cat = catFromSlug(slug);
  if (town === null || !cat) notFound();
  const d = await landingData(town, cat);
  return <Landing town={town} cat={cat} {...d} />;
}
