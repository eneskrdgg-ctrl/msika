"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CATEGORY_LABEL, TOWN_LABEL, pbDate } from "@/lib/labels";
import { paramsToQuery } from "@/lib/params";
import { getPB, errorMessage } from "@/lib/pb";
import { useAuth, toast } from "@/lib/client";
import { FilterIcon } from "./Icons";

export default function ResultsToolbar({ params, view, total, title }) {
  const router = useRouter();
  const { user } = useAuth();
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const qs = paramsToQuery(params);
  const link = (over) => {
    const q = paramsToQuery({ ...params, ...over });
    return q;
  };
  const go = (q, v = view) => router.push("/" + (q || v !== "list" ? "?" : "") + q + (v !== "list" ? (q ? "&" : "") + "view=" + v : ""));
  const viewHref = (v) => "/" + (qs || v !== "list" ? "?" : "") + qs + (v !== "list" ? (qs ? "&" : "") + "view=" + v : "");

  function nearMe() {
    if (params.near) { go(link({ near: undefined })); return; }
    if (!navigator.geolocation) { toast("Your browser can't share your location."); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLocating(false); go(link({ near: [+pos.coords.latitude.toFixed(3), +pos.coords.longitude.toFixed(3), 25], town: undefined })); },
      () => { setLocating(false); toast("Allow location access to see items near you, or pick your town."); },
      { timeout: 10000, maximumAge: 600000 }
    );
  }
  async function saveSearch() {
    if (!user) { toast("Sign in to save searches"); router.push("/signin?mode=signin&next=" + encodeURIComponent(window.location.pathname + window.location.search)); return; }
    const name = [params.q ? `“${params.q}”` : null, params.category ? CATEGORY_LABEL[params.category] : null, params.town ? TOWN_LABEL[params.town] : params.near ? "Near me" : null, params.max ? `under K ${params.max}` : null].filter(Boolean).join(" · ") || "All listings";
    setSaving(true);
    try {
      await getPB().collection("saved_searches").create({ user: user.id, name: name.slice(0, 120), params, last_seen_at: pbDate() });
      toast("Search saved. Find it under Saved.");
    } catch (e) { toast(errorMessage(e, "Couldn't save this search.")); }
    finally { setSaving(false); }
  }

  return (
    <div className="toolbar">
      <div className="toolbar-title">
        <h1>{title}</h1>
        <span className="muted small">{total.toLocaleString("en-US")} {total === 1 ? "listing" : "listings"}</span>
      </div>
      <div className="toolbar-actions">
        <button type="button" className="btn btn-sm side-toggle" onClick={() => document.documentElement.classList.toggle("side-open")}><FilterIcon /> Filters</button>
        <button type="button" className="btn btn-sm" aria-pressed={!!params.near} onClick={nearMe} disabled={locating}>{locating ? "Finding you…" : params.near ? "✓ Near me" : "Near me"}</button>
        <button type="button" className="btn btn-sm btn-ghost" onClick={saveSearch} disabled={saving}>Save search</button>
        <label className="sr-only" htmlFor="t-sort">Sort</label>
        <select id="t-sort" className="sort" value={params.sort || "new"} onChange={(e) => go(link({ sort: e.target.value === "new" ? undefined : e.target.value }))}>
          <option value="new">Newest first</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
        <div className="seg" role="group" aria-label="View">
          <Link href={viewHref("list")} aria-current={view === "list" ? "true" : undefined}>List</Link>
          <Link href={viewHref("grid")} aria-current={view === "grid" ? "true" : undefined}>Grid</Link>
          <Link href={viewHref("map")} aria-current={view === "map" ? "true" : undefined}>Map</Link>
        </div>
      </div>
    </div>
  );
}
