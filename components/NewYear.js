"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

// New Year look with snow: shows from Dec 31 to Jan 14 (Lusaka time) and is gone on Jan 15 by itself.
// ?ny=1 forces it on for a preview.
function lusakaNow() { return new Date(Date.now() + 2 * 3600e3); }
function season() {
  const d = lusakaNow(), m = d.getUTCMonth(), day = d.getUTCDate();
  if (m === 11 && day === 31) return { eve: true, year: d.getUTCFullYear() + 1 };
  if (m === 0 && day <= 14) return { eve: false, year: d.getUTCFullYear() };
  return null;
}

export default function NewYear() {
  const [s, setS] = useState(null);
  const [burst, setBurst] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    let v = season();
    const force = new URLSearchParams(window.location.search).get("ny") === "1";
    if (!v && force) v = { eve: false, year: lusakaNow().getUTCFullYear() + (lusakaNow().getUTCMonth() === 11 ? 1 : 0) };
    if (!v) return;
    let closed = false;
    try { closed = localStorage.getItem("msika:ny-closed") === String(v.year); } catch {}
    document.documentElement.classList.add("ny-season");
    setOn(true);
    if (!closed || force) setS(v);
    try {
      if (force || !sessionStorage.getItem("msika:ny-burst")) {
        sessionStorage.setItem("msika:ny-burst", "1");
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setBurst(true); setTimeout(() => setBurst(false), 3200); }
      }
    } catch {}
    return () => document.documentElement.classList.remove("ny-season");
  }, []);
  const close = () => { try { localStorage.setItem("msika:ny-closed", String(s.year)); } catch {} setS(null); };
  return (
    <>
      {on ? <div className="ny-snow" aria-hidden="true">{Array.from({ length: 26 }, (_, i) => <i key={i} />)}</div> : null}
      {burst ? <div className="ny-confetti" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} />)}</div> : null}
      {s ? (
        <section className="ny-banner" aria-label="New Year">
          <svg className="ny-fw" viewBox="0 0 120 120" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <line key={i} x1={60 + Math.cos(a) * 14} y1={60 + Math.sin(a) * 14} x2={60 + Math.cos(a) * 48} y2={60 + Math.sin(a) * 48} />; })}</svg>
          <div className="wrap ny-in">
            <div className="ny-year" aria-hidden="true">{s.year}</div>
            <div className="ny-txt">
              <strong>{s.eve ? `Happy New Year's Eve! ${s.year} is almost here 🎉` : `Happy New Year ${s.year}, Zambia! 🎉`}</strong>
              <span>New year, fresh start. Sell what you don't use and find what you need near you.</span>
            </div>
            <Link href="/sell" className="btn ny-cta">Post a free ad</Link>
            <button type="button" className="ny-x" onClick={close} aria-label="Close">×</button>
          </div>
        </section>
      ) : null}
    </>
  );
}
