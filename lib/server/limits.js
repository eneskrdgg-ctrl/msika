// Hourly safety net for the private-seller limit. The sell form already stops a private seller
// at PRIVATE_LIMIT live listings; this catches anyone who goes around the form (e.g. the raw API):
// their newest live listings past the limit are hidden, and the admin can look at them.
import "server-only";
import { getAdmin } from "./admin";
import { PRIVATE_LIMIT, cutoffDate } from "../labels";

export async function enforcePrivateLimit() {
  const admin = await getAdmin().catch(() => null);
  if (!admin) return 0;
  const live = await admin.collection("listings").getFullList({
    filter: admin.filter('stock = false && status = "active" && hidden = false && refreshed_at >= {:cut}', { cut: cutoffDate() }),
    fields: "id,seller,created", sort: "created", batch: 500,
  });
  const bySeller = new Map();
  for (const l of live) { const a = bySeller.get(l.seller) || []; a.push(l); bySeller.set(l.seller, a); }
  let hidden = 0;
  for (const [seller, ls] of bySeller) {
    if (ls.length <= PRIVATE_LIMIT) continue;
    const u = await admin.collection("users").getOne(seller, { fields: "id,is_shop" }).catch(() => null);
    if (!u || u.is_shop) continue;
    for (const l of ls.slice(PRIVATE_LIMIT)) { await admin.collection("listings").update(l.id, { hidden: true }); hidden++; }
    console.log("private limit: hid", ls.length - PRIVATE_LIMIT, "listings of", seller);
  }
  return hidden;
}
