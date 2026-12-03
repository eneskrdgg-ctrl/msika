// Phone category picker: "All <category> listings", its types with counts, then related categories.
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, CATEGORY_LABEL, SUBCATS } from "@/lib/labels";
import { fetchCategoryCounts, fetchSubCounts } from "@/lib/pb";

export const dynamic = "force-dynamic";

const RELATED = {
  phones: ["computers", "electronics", "music_games"],
  electronics: ["phones", "computers", "appliances"],
  computers: ["phones", "electronics", "books"],
  vehicles: ["vehicle_parts", "bikes", "building_tools"],
  vehicle_parts: ["vehicles", "bikes", "building_tools"],
  bikes: ["vehicles", "vehicle_parts", "sports"],
  furniture: ["appliances", "building_tools", "property"],
  appliances: ["furniture", "electronics", "property"],
  fashion: ["kids", "sports", "other"],
  kids: ["fashion", "books", "furniture"],
  sports: ["bikes", "fashion", "music_games"],
  building_tools: ["property", "furniture", "farming"],
  farming: ["livestock", "building_tools", "vehicles"],
  books: ["kids", "computers", "music_games"],
  music_games: ["electronics", "books", "sports"],
  property: ["furniture", "building_tools", "appliances"],
  livestock: ["farming", "building_tools", "vehicles"],
  other: ["furniture", "electronics", "fashion"],
};

export async function generateMetadata({ params }) {
  const { cat } = await params;
  return CATEGORY_LABEL[cat] ? { title: `${CATEGORY_LABEL[cat]} — choose a type`, robots: { index: false } } : {};
}

const n = (x) => (typeof x === "number" ? `(${x.toLocaleString("en-US")})` : "");

export default async function CategoryPicker({ params }) {
  const { cat } = await params;
  if (!CATEGORY_LABEL[cat]) notFound();
  const subs = SUBCATS[cat] || [];
  const [counts, subCounts] = await Promise.all([
    fetchCategoryCounts(CATEGORIES.map(([v]) => v)).catch(() => ({})),
    fetchSubCounts(cat, subs.map(([v]) => v)).catch(() => ({})),
  ]);
  const related = (RELATED[cat] || []).filter((c) => CATEGORY_LABEL[c]);
  return (
    <div className="pick">
      <div className="pick-bar">
        <Link href="/" className="pick-back" aria-label="Back to all categories">‹</Link>
        <h1>{CATEGORY_LABEL[cat]}</h1>
      </div>
      <ul className="pick-list">
        <li className="pick-all"><Link href={`/?category=${cat}`}><span>All “{CATEGORY_LABEL[cat]}” listings</span><span className="pick-n">{n(counts[cat])}</span><span className="pick-chev" aria-hidden="true">›</span></Link></li>
        {subs.map(([v, l]) => (
          <li key={v}><Link href={`/?category=${cat}&sub=${v}`}><span>{l}</span><span className="pick-n">{n(subCounts[v])}</span><span className="pick-chev" aria-hidden="true">›</span></Link></li>
        ))}
      </ul>
      {related.length ? (
        <>
          <h2 className="pick-h">Related categories</h2>
          <ul className="pick-list">
            {related.map((c) => (
              <li key={c}><Link href={`/category/${c}`}><span>{CATEGORY_LABEL[c]}</span><span className="pick-n">{n(counts[c])}</span><span className="pick-chev" aria-hidden="true">›</span></Link></li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
