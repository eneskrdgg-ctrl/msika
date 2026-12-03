"use client";
// Phone number with a country-code drop-down (Zambia +260 by default).
import { COUNTRIES_TOP, COUNTRIES_REST, countryByIso } from "@/lib/countries";

const opt = (c) => <option key={c.iso} value={c.iso}>{c.flag} +{c.dial} {c.name}</option>;

export default function PhoneInput({ id, label, help, iso, onIso, value, onChange, readOnly }) {
  const c = countryByIso(iso);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="phone-row">
        <select aria-label="Country code" value={c.iso} onChange={(e) => onIso(e.target.value)} disabled={readOnly}>
          <optgroup label="Nearby">{COUNTRIES_TOP.map(opt)}</optgroup>
          <optgroup label="All countries">{COUNTRIES_REST.map(opt)}</optgroup>
        </select>
        <input id={id} type="tel" autoComplete="tel-national" inputMode="tel" value={value} onChange={(e) => onChange(e.target.value)}
          placeholder={c.iso === "ZM" ? "e.g. 97 123 4567" : "Phone number"} maxLength={20} readOnly={readOnly} />
      </div>
      {help ? <span className="help">{help}</span> : null}
    </div>
  );
}
