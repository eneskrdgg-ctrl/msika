"use client";
// Town → neighbourhood (drop-down for the bigger towns) → street address (private).
import { useEffect, useState } from "react";
import { TOWNS } from "@/lib/labels";
import { areasFor, OTHER_AREA } from "@/lib/areas";

export default function AddressFields({ prefix, town, setTown, area, setArea, street, setStreet, errors = {} }) {
  const list = areasFor(town);
  const known = list && list.includes(area);
  const [other, setOther] = useState(false);
  // An area that isn't in the list (typed earlier) shows as "Other".
  useEffect(() => { if (list && area && !list.includes(area)) setOther(true); }, [town]); // eslint-disable-line
  const pick = known ? area : other || (list && area) ? OTHER_AREA : "";
  return (
    <>
      <div className="field">
        <label htmlFor={prefix + "-town"}>Town</label>
        <select id={prefix + "-town"} value={town} onChange={(e) => { setTown(e.target.value); setArea(""); setOther(false); }} aria-invalid={!!errors.town}>
          <option value="">Choose…</option>
          {TOWNS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        {errors.town ? <span className="err">{errors.town}</span> : null}
      </div>
      {town ? (
        <div className="field">
          <label htmlFor={prefix + "-area"}>Area / neighbourhood</label>
          {list ? (
            <select id={prefix + "-area"} value={pick} aria-invalid={!!errors.area}
              onChange={(e) => { const v = e.target.value; if (v === OTHER_AREA) { setOther(true); setArea(""); } else { setOther(false); setArea(v); } }}>
              <option value="">Choose your area…</option>
              {list.map((a) => <option key={a} value={a}>{a}</option>)}
              <option value={OTHER_AREA}>Other area…</option>
            </select>
          ) : null}
          {!list || pick === OTHER_AREA ? (
            <input id={list ? prefix + "-area-other" : prefix + "-area"} aria-label={list ? "Your area" : undefined} maxLength={60} value={area}
              onChange={(e) => setArea(e.target.value)} placeholder="Type your area, e.g. Kabulonga" style={list ? { marginTop: "var(--space-1)" } : undefined} aria-invalid={!!errors.area} />
          ) : null}
          {errors.area ? <span className="err">{errors.area}</span> : null}
        </div>
      ) : null}
      {town && setStreet ? (
        <div className="field">
          <label htmlFor={prefix + "-street"}>Street address (optional)</label>
          <input id={prefix + "-street"} autoComplete="street-address" maxLength={160} value={street} onChange={(e) => setStreet(e.target.value)} placeholder="e.g. Plot 12, Mwatusanga Road" />
          <span className="help">Private: only you can see it. Buyers see your town and area only.</span>
        </div>
      ) : null}
    </>
  );
}
