import { getPB, publicBase } from "@/lib/pb";
import { SITE_URL } from "@/lib/labels";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const fixed = ["", "/sell", "/blog", "/safety", "/about", "/contact", "/terms", "/privacy"].map((p) => ({ url: SITE_URL + p, changeFrequency: p ? "monthly" : "hourly", priority: p ? 0.5 : 1 }));
  try {
    const pb = getPB();
    const res = await pb.collection("listings").getList(1, 1000, { filter: publicBase(pb), sort: "-refreshed_at", fields: "id,updated", skipTotal: true });
    return fixed.concat(res.items.map((l) => ({ url: `${SITE_URL}/listing/${l.id}`, lastModified: new Date(String(l.updated).replace(" ", "T")), changeFrequency: "weekly", priority: 0.7 })));
  } catch {
    return fixed;
  }
}
