// Phone category picker, one step at a time:
//   /category/vehicles            → All "Cars & Vehicles" listings, then each type (Cars, SUVs…) with counts
//   /category/vehicles?sub=cars   → All "Cars" listings, then each make (Toyota, Nissan…) with counts
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CATEGORIES, CATEGORY_LABEL, SUBCATS, SUBCAT_PARENT, SUBCAT_LABEL, brandDef } from "@/lib/labels";
import { fetchCategoryCounts, fetchSubCounts, fetchBrandCounts } from "@/lib/pb";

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

export async function generateMetadata({ params, searchParams }) {
  const { cat } = await params;
  const { sub } = await searchParams;
  const name = SUBCAT_PARENT[sub] === cat ? SUBCAT_LABEL[sub] : CATEGORY_LABEL[cat];
  return name ? { title: `${name} — choose`, robots: { index: false }, alternates: { canonical: `/category/${cat}` + (SUBCAT_PARENT[sub] === cat ? `?sub=${sub}` : "") } } : {};
}

const n = (x) => (typeof x === "number" ? `(${x.toLocaleString("en-US")})` : "");
const results = (q) => "/?" + new URLSearchParams(q).toString();

function Row({ href, label, count, all }) {
  const cls = [all ? "pick-all" : "", count === 0 && !all ? "pick-zero" : ""].filter(Boolean).join(" ");
  return (
    <li className={cls || undefined}>
      <Link href={href}><span>{label}</span><span className="pick-n">{n(count)}</span><span className="pick-chev" aria-hidden="true">›</span></Link>
    </li>
  );
}

export default async function CategoryPicker({ params, searchParams }) {
  const { cat } = await params;
  const { sub: rawSub } = await searchParams;
  if (!CATEGORY_LABEL[cat]) notFound();
  const sub = SUBCAT_PARENT[rawSub] === cat ? rawSub : null;

  // Step 3: a type's makes / brands.
  if (sub) {
    const def = brandDef(cat, sub);
    if (!def) redirect(results({ category: cat, sub }));
    const [subCounts, brands] = await Promise.all([
      fetchSubCounts(cat, (SUBCATS[cat] || []).map(([v]) => v)).catch(() => ({})),
      fetchBrandCounts(cat, sub, def.key).catch(() => ({})),
    ]);
    return (
      <div className="pick">
        <div className="pick-bar">
          <Link href={`/category/${cat}`} className="pick-back" aria-label={`Back to ${CATEGORY_LABEL[cat]}`}>‹</Link>
          <div><p className="pick-crumb">{CATEGORY_LABEL[cat]}</p><h1>{SUBCAT_LABEL[sub]}</h1></div>
        </div>
        <ul className="pick-list">
          <Row all href={results({ category: cat, sub })} label={`All “${SUBCAT_LABEL[sub]}” listings`} count={subCounts[sub]} />
        </ul>
        <h2 className="pick-h">{def.label === "Make" ? "Choose a make" : "Choose a brand"}</h2>
        <ul className="pick-list">
          {[...def.options].sort((a, b) => (a === "Other") - (b === "Other") || (brands[b] || 0) - (brands[a] || 0)).map((o) => (
            <Row key={o} href={results({ category: cat, sub, ["a_" + def.key]: o })} label={o === "Other" ? `Other ${def.label.toLowerCase()}s` : o} count={brands[o] || 0} />
          ))}
        </ul>
      </div>
    );
  }

  // Step 2: a category's types.
  const subs = SUBCATS[cat] || [];
  const [counts, subCounts] = await Promise.all([
    fetchCategoryCounts(CATEGORIES.map(([v]) => v)).catch(() => ({})),
    fetchSubCounts(cat, subs.map(([v]) => v)).catch(() => ({})),
  ]);
  const related = (RELATED[cat] || []).filter((c) => CATEGORY_LABEL[c]);
  const busy = CATEGORIES.filter(([c]) => c !== cat && counts[c] > 0).sort((a, b) => counts[b[0]] - counts[a[0]]).slice(0, 4);
  return (
    <div className="pick">
      <div className="pick-bar">
        <Link href="/" className="pick-back" aria-label="Back to all categories">‹</Link>
        <h1>{CATEGORY_LABEL[cat]}</h1>
      </div>
      {counts[cat] === 0 ? (
        <div className="card stack pick-empty">
          <h2>Be the first to sell in {CATEGORY_LABEL[cat]}</h2>
          <p className="muted">Nobody has listed anything here yet. Your listing will be the first one buyers see.</p>
          <Link className="btn btn-primary" href="/sell">Post a free listing</Link>
          {busy.length ? (
            <p className="small">Or browse: {busy.map(([c, l], i) => <span key={c}>{i ? " · " : ""}<Link href={results({ category: c })}>{l} ({counts[c]})</Link></span>)}</p>
          ) : null}
        </div>
      ) : null}
      <ul className="pick-list">
        <Row all href={results({ category: cat })} label={`All “${CATEGORY_LABEL[cat]}” listings`} count={counts[cat]} />
        {[...subs].sort((a, b) => (subCounts[b[0]] > 0) - (subCounts[a[0]] > 0)).map(([v, l]) => (
          <Row key={v} href={brandDef(cat, v) ? `/category/${cat}?sub=${v}` : results({ category: cat, sub: v })} label={l} count={subCounts[v]} />
        ))}
      </ul>
      {related.length ? (
        <>
          <h2 className="pick-h">Related categories</h2>
          <ul className="pick-list">
            {related.map((c) => <Row key={c} href={`/category/${c}`} label={CATEGORY_LABEL[c]} count={counts[c]} />)}
          </ul>
        </>
      ) : null}
    </div>
  );
}
