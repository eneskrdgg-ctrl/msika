"use client";
// Phone number with a searchable country-code picker (Zambia +260 by default).
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { COUNTRIES, COUNTRIES_TOP, COUNTRIES_REST, countryByIso } from "@/lib/countries";

const fold = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function CountryPicker({ iso, onPick, onClose }) {
  const [q, setQ] = useState("");
  const input = useRef(null);
  useEffect(() => {
    input.current?.focus();
    const esc = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", esc);
    document.documentElement.classList.add("sheet-open");
    return () => { document.removeEventListener("keydown", esc); document.documentElement.classList.remove("sheet-open"); };
  }, [onClose]);

  const hits = useMemo(() => {
    const t = fold(q.trim());
    if (!t) return null;
    const digits = t.replace(/^\+/, "");
    return COUNTRIES.filter((c) => fold(c.name).includes(t) || c.iso.toLowerCase() === t || (/^\d+$/.test(digits) && c.dial.startsWith(digits)))
      .map((c) => [c, c.dial === digits ? 0 : fold(c.name).startsWith(t) ? 1 : 2])
      .sort((a, b) => a[1] - b[1]).map(([c]) => c);
  }, [q]);

  const row = (c) => (
    <li key={c.iso}>
      <button type="button" className={c.iso === iso ? "on" : ""} onClick={() => onPick(c.iso)} aria-current={c.iso === iso ? "true" : undefined}>
        <span className="cc-flag" aria-hidden="true">{c.flag}</span>
        <span className="cc-name">{c.name}</span>
        <span className="cc-dial" translate="no">{"+" + c.dial}</span>
      </button>
    </li>
  );

  return createPortal(
    <div className="sheet-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet cc-sheet" role="dialog" aria-modal="true" aria-label="Choose your country code">
        <div className="sheet-head">
          <strong>Country code</strong>
          <button type="button" className="close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <input ref={input} type="search" className="cc-search" placeholder="Search country or code, e.g. Kenya or 254" value={q}
          onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (hits && hits[0]) onPick(hits[0].iso); } }}
          aria-label="Search countries" autoComplete="off" enterKeyHint="search" />
        <div className="cc-list">
          {hits ? (
            hits.length ? <ul>{hits.map(row)}</ul> : <p className="muted small" style={{ padding: "var(--space-2)" }}>No country matches “{q.trim()}”.</p>
          ) : (
            <>
              <p className="cc-group">Nearby</p>
              <ul>{COUNTRIES_TOP.map(row)}</ul>
              <p className="cc-group">All countries</p>
              <ul>{COUNTRIES_REST.map(row)}</ul>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function PhoneInput({ id, label, help, iso, onIso, value, onChange, readOnly }) {
  const c = countryByIso(iso);
  const [open, setOpen] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="phone-row" translate="no">
        <button type="button" className="cc-btn" onClick={() => setOpen(true)} disabled={readOnly} aria-haspopup="dialog" aria-label={`Country code: ${c.name} +${c.dial}. Change`}>
          {/* Own element per country, so browser translation can't leave the old code on screen. */}
          <span key={c.iso} className="cc-current"><span aria-hidden="true">{c.flag}</span> {"+" + c.dial}</span>
          <span className="cc-caret" aria-hidden="true">▾</span>
        </button>
        <input id={id} type="tel" autoComplete="tel-national" inputMode="tel" value={value} onChange={(e) => onChange(e.target.value)}
          placeholder={c.iso === "ZM" ? "e.g. 97 123 4567" : "Phone number"} maxLength={20} readOnly={readOnly} />
      </div>
      {help ? <span className="help">{help}</span> : null}
      {open ? <CountryPicker iso={c.iso} onPick={(v) => { onIso(v); setOpen(false); document.getElementById(id)?.focus(); }} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}
