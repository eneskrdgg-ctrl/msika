"use client";
import { Children, useState } from "react";

/** Tabs for the listing page. Panels are rendered on the server and passed in as children. */
export default function DetailTabs({ tabs, children }) {
  const [cur, setCur] = useState(0);
  const panels = Children.toArray(children);
  return (
    <div className="d-tabs">
      <div role="tablist" aria-label="Listing information">
        {tabs.map((t, i) => (
          <button key={t} type="button" role="tab" id={`tab-${i}`} aria-selected={cur === i} aria-controls={`panel-${i}`} tabIndex={cur === i ? 0 : -1}
            onClick={() => setCur(i)}
            onKeyDown={(e) => { if (e.key === "ArrowRight") setCur((cur + 1) % tabs.length); if (e.key === "ArrowLeft") setCur((cur - 1 + tabs.length) % tabs.length); }}>
            {t}
          </button>
        ))}
      </div>
      {panels.map((p, i) => (
        <div key={i} role="tabpanel" id={`panel-${i}`} aria-labelledby={`tab-${i}`} hidden={cur !== i}>{p}</div>
      ))}
    </div>
  );
}
