"use client";
import { useEffect, useState } from "react";
import ListingCard from "./ListingCard";
import { fetchListingsByIds } from "@/lib/pb";

export default function RecentlyViewed() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    let ids = [];
    try { ids = JSON.parse(localStorage.getItem("msika:recent") || "[]"); } catch {}
    if (Array.isArray(ids) && ids.length) fetchListingsByIds(ids.slice(0, 8)).then(setItems);
  }, []);
  if (items.length < 2) return null;
  return (
    <section className="section" style={{ paddingTop: "var(--space-2)" }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h2 style={{ fontSize: "var(--text-h3)" }}>Recently viewed</h2>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { try { localStorage.removeItem("msika:recent"); } catch {} setItems([]); }}>Clear</button>
      </div>
      <div className="grid">{items.map((l) => <ListingCard key={l.id} l={l} />)}</div>
    </section>
  );
}
