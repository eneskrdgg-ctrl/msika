"use client";
import { useEffect, useState } from "react";
import { getPB } from "@/lib/pb";

// The list of shop members, loaded once per page view and shared by every card.
let cache = null;
let cachedAt = 0;
export function loadShops() {
  if (!cache || Date.now() - cachedAt > 5 * 60e3) {
    cachedAt = Date.now();
    cache = getPB().collection("shops").getFullList({ fields: "id,name" })
      .then((rows) => Object.fromEntries(rows.map((r) => [r.id, r.name])))
      .catch(() => { cache = null; return {}; });
  }
  return cache;
}

/** "Shop" label for listings from members that sell brand-new stock. */
export default function ShopBadge({ sellerId }) {
  const [shop, setShop] = useState(false);
  useEffect(() => {
    if (!sellerId) return;
    let alive = true;
    loadShops().then((m) => { if (alive) setShop(!!m[sellerId]); });
    return () => { alive = false; };
  }, [sellerId]);
  if (!shop) return null;
  return <span className="shop-badge" title="A local shop selling brand-new stock">Shop</span>;
}
