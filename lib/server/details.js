// Server-only: the public, contact-free copy of a listing's description.
// listing_details stays members-only in the database; visitors get this masked text.
import "server-only";
import { getAdmin } from "./admin";
import { maskContacts } from "../contactMask";

const cache = new Map(); // id -> [time, result]
const TTL = 60 * 1000;

export async function publicDescription(listingId) {
  if (!/^[a-z0-9]{15}$/.test(String(listingId))) return { text: "", hidden: false };
  const hit = cache.get(listingId);
  if (hit && Date.now() - hit[0] < TTL) return hit[1];
  let res = { text: "", hidden: false };
  try {
    const admin = await getAdmin();
    if (admin) {
      const r = await admin.collection("listing_details").getOne(listingId, { fields: "description" });
      res = maskContacts(r.description || "");
    }
  } catch { /* no description yet */ }
  if (cache.size > 500) cache.clear();
  cache.set(listingId, [Date.now(), res]);
  return res;
}
