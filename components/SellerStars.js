"use client";
import { useEffect, useState } from "react";
import { getPB } from "@/lib/pb";

// All seller ratings, loaded once per page view (one small list) and shared by every card.
let cache = null;
let cachedAt = 0;
function loadRatings() {
  if (!cache || Date.now() - cachedAt > 5 * 60e3) {
    cachedAt = Date.now();
    cache = getPB().collection("seller_ratings").getFullList({ fields: "id,avg,count", batch: 500 })
      .then((rows) => Object.fromEntries(rows.map((r) => [r.id, { avg: Number(r.avg) || 0, count: Number(r.count) || 0 }])))
      .catch(() => { cache = null; return {}; });
  }
  return cache;
}

export default function SellerStars({ sellerId }) {
  const [r, setR] = useState(null);
  useEffect(() => {
    if (!sellerId) return;
    let alive = true;
    loadRatings().then((m) => { if (alive) setR(m[sellerId] || null); });
    return () => { alive = false; };
  }, [sellerId]);
  if (!r || !r.count) return null;
  return (
    <span className="sstars" title={`Seller rated ${r.avg.toFixed(1)} out of 5 by ${r.count} ${r.count === 1 ? "buyer" : "buyers"}`}>
      <span aria-hidden="true">★</span> {r.avg.toFixed(1)} <span className="muted">({r.count})</span>
    </span>
  );
}
