"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TOWNS, attrsFor, CONDITIONS } from "@/lib/labels";
import { paramsToQuery } from "@/lib/params";

/** Sidebar filter panels. Each panel opens and closes; Apply runs the search. */
export default function Filters({ params, view }) {
  const router = useRouter();
  const [town, setTown] = useState(params.town || "");
  const [min, setMin] = useState(params.min || "");
  const [max, setMax] = useState(params.max || "");
  const [free, setFree] = useState(params.free === "1");
  const [cond, setCond] = useState(params.cond || "");
  const [days, setDays] = useState(params.days || "");
  const [ask, setAsk] = useState(params.ask === "1");
  const [stype, setStype] = useState(params.stype || "");
  const bad = min !== "" && max !== "" && Number(min) > Number(max);
  const [attrs, setAttrs] = useState(params.attrs || {});
  const defs = (params.category ? attrsFor(params.category, params.sub) : []).filter((d) => d.filter);

  function build() {
    const p = { q: params.q, category: params.category, sub: params.sub, sort: params.sort, near: params.near };
    if (town) p.town = town;
    if (min) p.min = String(min).replace(/\D/g, "");
    if (max) p.max = String(max).replace(/\D/g, "");
    if (free) p.free = "1";
    else if (ask) p.ask = "1";
    if (stype) p.stype = stype;
    if (cond) p.cond = cond;
    if (days) p.days = days;
    const a = Object.fromEntries(Object.entries(attrs).filter(([, x]) => x !== "" && x != null));
    if (Object.keys(a).length) p.attrs = a;
    return p;
  }
  function apply(e) {
    e && e.preventDefault();
    if (bad) { const m = document.getElementById("f-max"); if (m) m.focus(); return; }
    const qs = paramsToQuery(build());
    const v = view && view !== "list" ? (qs ? "&" : "") + "view=" + view : "";
    router.push("/" + (qs || v ? "?" : "") + qs + v);
    document.documentElement.classList.remove("side-open");
  }
  function clear() {
    setTown(""); setMin(""); setMax(""); setFree(false); setAsk(false); setStype(""); setCond(""); setDays(""); setAttrs({});
    const qs = paramsToQuery({ q: params.q, category: params.category, sub: params.sub });
    router.push("/" + (qs ? "?" + qs : ""));
    document.documentElement.classList.remove("side-open");
  }
  const has = (k) => !!params[k];

  return (
    <form className="panels" onSubmit={apply}>
      <details className="panel" open>
        <summary>Town</summary>
        <div className="panel-body">
          <label className="sr-only" htmlFor="f-town">Town</label>
          <select id="f-town" value={town} onChange={(e) => setTown(e.target.value)}>
            <option value="">All of Zambia</option>
            {TOWNS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </details>

      <details className="panel" open>
        <summary>Price (K)</summary>
        <div className="panel-body">
          <div className="pair">
            <input id="f-min" type="number" min="0" step="1" aria-label="Minimum price" inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} placeholder="Min" aria-invalid={bad || undefined} />
            <span aria-hidden="true">–</span>
            <input id="f-max" type="number" min="0" step="1" aria-label="Maximum price" inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} placeholder="Max" aria-invalid={bad || undefined} aria-describedby={bad ? "f-price-err" : undefined} />
          </div>
          {bad ? <p id="f-price-err" className="form-error small" role="alert">Min price is higher than max price.</p> : null}
          <label className="check"><input type="checkbox" checked={free} onChange={(e) => { setFree(e.target.checked); if (e.target.checked) setAsk(false); }} /> Free items only</label>
          <label className="check"><input type="checkbox" checked={ask} onChange={(e) => { setAsk(e.target.checked); if (e.target.checked) setFree(false); }} /> “Ask for price” only (shops that quote in chat)</label>
        </div>
      </details>

      {defs.map((d) => (
        <details className="panel" key={d.key} open={!!(params.attrs && (params.attrs[d.key] || params.attrs[d.key + "_min"] || params.attrs[d.key + "_max"]))}>
          <summary>{d.label}</summary>
          <div className="panel-body">
            {d.filter === "range" ? (
              <div className="pair">
                <input aria-label={d.label + " from"} inputMode="numeric" value={attrs[d.key + "_min"] || ""} placeholder="From" onChange={(e) => setAttrs({ ...attrs, [d.key + "_min"]: e.target.value.replace(/\D/g, "") })} />
                <span aria-hidden="true">–</span>
                <input aria-label={d.label + " to"} inputMode="numeric" value={attrs[d.key + "_max"] || ""} placeholder="To" onChange={(e) => setAttrs({ ...attrs, [d.key + "_max"]: e.target.value.replace(/\D/g, "") })} />
              </div>
            ) : d.type === "select" ? (
              <fieldset className="radios">
                <legend className="sr-only">{d.label}</legend>
                <label className="check"><input type="radio" name={"fa-" + d.key} checked={!attrs[d.key]} onChange={() => setAttrs({ ...attrs, [d.key]: "" })} /> Any</label>
                {d.options.map((o) => (
                  <label className="check" key={o}><input type="radio" name={"fa-" + d.key} checked={attrs[d.key] === o} onChange={() => setAttrs({ ...attrs, [d.key]: o })} /> {o}</label>
                ))}
              </fieldset>
            ) : (
              <input aria-label={d.label} value={attrs[d.key] || ""} placeholder={d.placeholder || "Any"} onChange={(e) => setAttrs({ ...attrs, [d.key]: e.target.value })} />
            )}
          </div>
        </details>
      ))}

      <details className="panel" open={has("stype")}>
        <summary>Seller</summary>
        <div className="panel-body">
          <fieldset className="radios">
            <legend className="sr-only">Seller type</legend>
            {[["", "Anyone"], ["private", "Private sellers (second-hand)"], ["shop", "Shops (brand-new stock)"]].map(([v, l]) => (
              <label className="check" key={v || "any"}><input type="radio" name="f-stype" checked={stype === v} onChange={() => setStype(v)} /> {l}</label>
            ))}
          </fieldset>
        </div>
      </details>

      <details className="panel" open={has("cond")}>
        <summary>Condition</summary>
        <div className="panel-body">
          <fieldset className="radios">
            <legend className="sr-only">Condition</legend>
            <label className="check"><input type="radio" name="f-cond" checked={!cond} onChange={() => setCond("")} /> Any</label>
            {CONDITIONS.map(([v, l]) => <label className="check" key={v}><input type="radio" name="f-cond" checked={cond === v} onChange={() => setCond(v)} /> {l}</label>)}
          </fieldset>
        </div>
      </details>

      <details className="panel" open={has("days")}>
        <summary>Date posted</summary>
        <div className="panel-body">
          <fieldset className="radios">
            <legend className="sr-only">Date posted</legend>
            {[["", "Any time"], ["1", "Last 24 hours"], ["2", "Last 48 hours"], ["7", "Last 7 days"], ["30", "Last 30 days"]].map(([v, l]) => (
              <label className="check" key={v || "any"}><input type="radio" name="f-days" checked={days === v} onChange={() => setDays(v)} /> {l}</label>
            ))}
          </fieldset>
        </div>
      </details>

      <div className="panel-actions">
        <button type="submit" className="btn btn-primary btn-block">Search</button>
        <button type="button" className="btn btn-ghost btn-block" onClick={clear}>Clear filters</button>
      </div>
    </form>
  );
}
