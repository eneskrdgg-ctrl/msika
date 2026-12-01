"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TOWNS, ATTRS, CATEGORY_LABEL, TOWN_LABEL, pbDate } from "@/lib/labels";
import { paramsToQuery } from "@/lib/params";
import { getPB, errorMessage } from "@/lib/pb";
import { useAuth, toast } from "@/lib/client";
import { FilterIcon } from "./Icons";

export default function Filters({ params, view }) {
  const router = useRouter();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [town, setTown] = useState(params.town || "");
  const [sort, setSort] = useState(params.sort || "new");
  const [min, setMin] = useState(params.min || "");
  const [max, setMax] = useState(params.max || "");
  const [free, setFree] = useState(params.free === "1");
  const [attrs, setAttrs] = useState(params.attrs || {});
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const defs = (params.category && ATTRS[params.category] || []).filter((d) => d.filter);

  function build(over = {}) {
    const v = { town, sort, min, max, free, attrs, near: params.near, ...over };
    const p = { q: params.q, category: params.category };
    if (v.town) p.town = v.town;
    if (v.sort && v.sort !== "new") p.sort = v.sort;
    if (v.min) p.min = String(v.min).replace(/\D/g, "");
    if (v.max) p.max = String(v.max).replace(/\D/g, "");
    if (v.free) p.free = "1";
    if (v.near) p.near = v.near;
    const a = Object.fromEntries(Object.entries(v.attrs || {}).filter(([, x]) => x !== "" && x != null));
    if (Object.keys(a).length) p.attrs = a;
    return p;
  }
  function go(over = {}) {
    const qs = paramsToQuery(build(over));
    router.push("/" + (qs || view === "map" ? "?" : "") + qs + (view === "map" ? (qs ? "&" : "") + "view=map" : ""));
  }
  function clear() {
    setTown(""); setSort("new"); setMin(""); setMax(""); setFree(false); setAttrs({});
    const qs = paramsToQuery({ q: params.q, category: params.category });
    router.push("/" + (qs ? "?" + qs : ""));
  }
  function nearMe() {
    if (params.near) { go({ near: null }); return; }
    if (!navigator.geolocation) { toast("Your browser can't share your location."); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLocating(false); go({ near: [+pos.coords.latitude.toFixed(3), +pos.coords.longitude.toFixed(3), 25], town: "" }); },
      () => { setLocating(false); toast("Allow location access to see items near you, or pick your town."); },
      { timeout: 10000, maximumAge: 600000 }
    );
  }
  async function saveSearch() {
    if (!user) { toast("Sign in to save searches"); router.push("/signin?next=" + encodeURIComponent(window.location.pathname + window.location.search)); return; }
    const p = build();
    const name = [p.q ? `“${p.q}”` : null, p.category ? CATEGORY_LABEL[p.category] : null, p.town ? TOWN_LABEL[p.town] : p.near ? "Near me" : null, p.max ? `under K ${p.max}` : null].filter(Boolean).join(" · ") || "All listings";
    setSaving(true);
    try {
      await getPB().collection("saved_searches").create({ user: user.id, name: name.slice(0, 120), params: p, last_seen_at: pbDate() });
      toast("Search saved. Find it under Saved.");
    } catch (e) { toast(errorMessage(e, "Couldn't save this search.")); }
    finally { setSaving(false); }
  }
  const active = [params.town, params.min, params.max, params.free, params.near, params.attrs, params.sort && params.sort !== "new"].filter(Boolean).length;

  return (
    <form className="filters" data-open={open ? "true" : "false"} onSubmit={(e) => { e.preventDefault(); go(); setOpen(false); }}>
      <div className="row filter-top">
        <button type="button" className="btn btn-sm filters-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          <FilterIcon /> Filters{active ? ` (${active})` : ""}
        </button>
        <button type="button" className="btn btn-sm" aria-pressed={!!params.near} onClick={nearMe} disabled={locating}>
          {locating ? "Finding you…" : params.near ? "✓ Near me" : "Near me"}
        </button>
        <button type="button" className="btn btn-sm btn-ghost" onClick={saveSearch} disabled={saving}>Save search</button>
      </div>
      <div className="field">
        <label htmlFor="f-town">Town</label>
        <select id="f-town" value={town} onChange={(e) => { setTown(e.target.value); if (!open) go({ town: e.target.value, near: null }); }}>
          <option value="">All of Zambia</option>
          {TOWNS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="f-sort">Sort</label>
        <select id="f-sort" value={sort} onChange={(e) => { setSort(e.target.value); if (!open) go({ sort: e.target.value }); }}>
          <option value="new">Newest first</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="f-min">Min price (K)</label>
        <input id="f-min" inputMode="numeric" pattern="[0-9]*" value={min} onChange={(e) => setMin(e.target.value)} placeholder="Min K" />
      </div>
      <div className="field">
        <label htmlFor="f-max">Max price (K)</label>
        <input id="f-max" inputMode="numeric" pattern="[0-9]*" value={max} onChange={(e) => setMax(e.target.value)} placeholder="Max K" />
      </div>
      {defs.map((d) => d.filter === "range" ? (
        <div className="field" key={d.key}>
          <span className="label">{d.label}</span>
          <div className="row" style={{ flexWrap: "nowrap" }}>
            <input aria-label={d.label + " from"} inputMode="numeric" value={attrs[d.key + "_min"] || ""} placeholder="From" onChange={(e) => setAttrs({ ...attrs, [d.key + "_min"]: e.target.value.replace(/\D/g, "") })} />
            <input aria-label={d.label + " to"} inputMode="numeric" value={attrs[d.key + "_max"] || ""} placeholder="To" onChange={(e) => setAttrs({ ...attrs, [d.key + "_max"]: e.target.value.replace(/\D/g, "") })} />
          </div>
        </div>
      ) : (
        <div className="field" key={d.key}>
          <label htmlFor={"fa-" + d.key}>{d.label}</label>
          {d.type === "select" ? (
            <select id={"fa-" + d.key} value={attrs[d.key] || ""} onChange={(e) => setAttrs({ ...attrs, [d.key]: e.target.value })}>
              <option value="">Any</option>
              {d.options.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : (
            <input id={"fa-" + d.key} value={attrs[d.key] || ""} placeholder={d.placeholder || "Any"} onChange={(e) => setAttrs({ ...attrs, [d.key]: e.target.value })} />
          )}
        </div>
      ))}
      <div className="actions">
        <label className="check"><input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} /> Free only</label>
        <button type="submit" className="btn btn-primary">Show results</button>
        {active ? <button type="button" className="btn btn-ghost" onClick={clear}>Clear</button> : null}
      </div>
    </form>
  );
}
