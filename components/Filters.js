"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TOWNS } from "@/lib/labels";
import { FilterIcon } from "./Icons";

export default function Filters({ params }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [town, setTown] = useState(params.town || "");
  const [sort, setSort] = useState(params.sort || "new");
  const [min, setMin] = useState(params.min || "");
  const [max, setMax] = useState(params.max || "");
  const [free, setFree] = useState(params.free === "1");

  function go(over = {}) {
    const v = { town, sort, min, max, free, ...over };
    const n = new URLSearchParams();
    if (params.q) n.set("q", params.q);
    if (params.category) n.set("category", params.category);
    if (v.town) n.set("town", v.town);
    if (v.sort && v.sort !== "new") n.set("sort", v.sort);
    if (v.min) n.set("min", String(v.min).replace(/\D/g, ""));
    if (v.max) n.set("max", String(v.max).replace(/\D/g, ""));
    if (v.free) n.set("free", "1");
    const qs = n.toString();
    router.push("/" + (qs ? "?" + qs : ""));
  }
  function clear() {
    setTown(""); setSort("new"); setMin(""); setMax(""); setFree(false);
    const n = new URLSearchParams();
    if (params.q) n.set("q", params.q);
    if (params.category) n.set("category", params.category);
    router.push("/" + (n.toString() ? "?" + n : ""));
  }
  const active = [params.town, params.min, params.max, params.free, params.sort && params.sort !== "new"].filter(Boolean).length;

  return (
    <form className="filters" data-open={open ? "true" : "false"} onSubmit={(e) => { e.preventDefault(); go(); setOpen(false); }}>
      <button type="button" className="btn btn-sm filters-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <FilterIcon /> Filters{active ? ` (${active})` : ""}
      </button>
      <div className="field">
        <label htmlFor="f-town">Town</label>
        <select id="f-town" value={town} onChange={(e) => { setTown(e.target.value); if (!open) go({ town: e.target.value }); }}>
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
      <div className="actions">
        <label className="check"><input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} /> Free only</label>
        <button type="submit" className="btn btn-primary">Show results</button>
        {active ? <button type="button" className="btn btn-ghost" onClick={clear}>Clear</button> : null}
      </div>
    </form>
  );
}
