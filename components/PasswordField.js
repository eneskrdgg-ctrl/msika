"use client";
// New-password input with show/hide and a live checklist of the password rules.
import { useState } from "react";
import { PASSWORD_RULES } from "@/lib/labels";

export default function PasswordField({ id, label = "Password", value, onChange, autoComplete = "new-password" }) {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="pw-wrap">
        <input id={id} type={show ? "text" : "password"} autoComplete={autoComplete} value={value} onChange={(e) => onChange(e.target.value)} maxLength={72} aria-describedby={id + "-rules"} />
        <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
      </div>
      <ul className="pw-rules" id={id + "-rules"} aria-live="polite">
        {PASSWORD_RULES.map(([k, text, ok]) => {
          const good = ok(value || "");
          return <li key={k} className={good ? "ok" : ""}><span aria-hidden="true">{good ? "✓" : "•"}</span> {text}<span className="sr-only">{good ? " (done)" : " (needed)"}</span></li>;
        })}
      </ul>
    </div>
  );
}
