// Server-only: turn a member into a shop (or back) and switch their listings to match.
// Shop listings are stock: they don't expire and go "out of stock" instead of "sold".
import "server-only";

export async function setShop(admin, userId, on, profile = null) {
  const u = await admin.collection("users").update(userId, { ...(profile || {}), is_shop: !!on }, { fields: "id,is_shop" });
  const L = admin.collection("listings");
  const theirs = await L.getFullList({ filter: admin.filter("seller = {:s}", { s: userId }), fields: "id,status,stock" });
  for (const l of theirs) {
    const upd = { stock: !!on };
    if (on && l.status === "sold") upd.status = "out_of_stock";
    // Back to a private seller: stock that ran out counts as sold, and the 60-day clock starts again.
    if (!on && l.status === "out_of_stock") upd.status = "sold";
    if (!on && l.stock) upd.refreshed_at = new Date(Date.now() - 2000).toISOString().replace("T", " ");
    if (l.stock !== !!on || upd.status) await L.update(l.id, upd);
  }
  return u;
}
