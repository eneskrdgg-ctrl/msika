import { getPB, publicBase, withRetry, fetchTownCatCounts, countFor } from "@/lib/pb";
import { SITE_URL, CATEGORIES } from "@/lib/labels";
import { PLACES, landingPath } from "@/lib/seo";
export const dynamic = "force-dynamic";

const date = (s) => new Date(String(s).replace(" ", "T"));

export default async function sitemap() {
  const now = new Date();
  const fixed = ["", "/sell", "/blog", "/safety", "/about", "/contact", "/terms", "/privacy"].map((p) => ({ url: SITE_URL + p, lastModified: now, changeFrequency: p ? "monthly" : "hourly", priority: p ? 0.4 : 1 }));
  const pb = getPB();
  const [counts, listings, posts] = await Promise.all([
    fetchTownCatCounts().catch(() => null),
    withRetry(() => pb.collection("listings").getList(1, 5000, { filter: publicBase(pb), sort: "-refreshed_at", fields: "id,updated,seller", skipTotal: true })).then((r) => r.items).catch(() => []),
    withRetry(() => pb.collection("posts").getList(1, 500, { filter: "published = true", fields: "slug,updated", skipTotal: true })).then((r) => r.items).catch(() => []),
  ]);

  // Search pages: all of Zambia, every town, every category, and town + category where there is something for sale.
  const cats = CATEGORIES.map(([c]) => c);
  const land = [{ url: SITE_URL + landingPath("", ""), priority: 0.9 }];
  for (const c of cats) land.push({ url: SITE_URL + landingPath("", c), priority: 0.8 });
  for (const t of PLACES) {
    land.push({ url: SITE_URL + landingPath(t, ""), priority: 0.8 });
    for (const c of cats) if (countFor(counts, t, c) > 0) land.push({ url: SITE_URL + landingPath(t, c), priority: 0.7 });
  }

  const sellers = [...new Set(listings.map((l) => l.seller).filter(Boolean))];
  return [
    ...fixed,
    ...land.map((x) => ({ ...x, lastModified: now, changeFrequency: "daily" })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: date(p.updated), changeFrequency: "monthly", priority: 0.6 })),
    ...listings.map((l) => ({ url: `${SITE_URL}/listing/${l.id}`, lastModified: date(l.updated), changeFrequency: "weekly", priority: 0.6 })),
    ...sellers.map((s) => ({ url: `${SITE_URL}/seller/${s}`, changeFrequency: "weekly", priority: 0.3 })),
  ];
}
