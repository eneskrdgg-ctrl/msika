"use client";
import { useEffect, useState } from "react";

// Set this to the Play Store page once the Android app is published there.
export const PLAY_URL = "";

/** "Get the Msika app" box: Play Store link when set, else the browser's install prompt, else how-to steps. */
export default function AppDownload() {
  const [state, setState] = useState("hidden"); // hidden | play | prompt | steps
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const standalone = window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone || document.referrer.startsWith("android-app://");
    if (standalone) return;
    if (PLAY_URL && /android/i.test(navigator.userAgent)) { setState("play"); return; }
    const sync = () => setState(window.__msikaInstall ? "prompt" : "steps");
    sync();
    window.addEventListener("msika:installable", sync);
    const done = () => setState("hidden");
    window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("msika:installable", sync); window.removeEventListener("appinstalled", done); };
  }, []);
  if (state === "hidden") return null;
  const ios = typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);

  async function install() {
    const p = window.__msikaInstall;
    if (!p) { setOpen(true); return; }
    p.prompt();
    try { const r = await p.userChoice; if (r?.outcome === "accepted") setState("hidden"); } catch {}
    window.__msikaInstall = null;
  }

  return (
    <div className="app-dl">
      <img src="/logo-mark.svg" alt="" width="40" height="40" />
      <div className="app-dl-text">
        <strong>Get the Msika app</strong>
        <span className="small muted">Free, fast and uses little data. Get a message the moment a buyer writes.</span>
        {open && state === "steps" ? (
          <span className="small">
            {ios ? <>In Safari, tap <b>Share</b> then <b>Add to Home Screen</b>.</> : <>Tap the <b>⋮</b> menu in Chrome, then <b>Install app</b> or <b>Add to Home screen</b>.</>}
          </span>
        ) : null}
      </div>
      {state === "play" ? (
        <a className="btn btn-primary btn-sm" href={PLAY_URL} target="_blank" rel="noopener">Download</a>
      ) : state === "prompt" ? (
        <button type="button" className="btn btn-primary btn-sm" onClick={install}>Install</button>
      ) : (
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(!open)} aria-expanded={open}>How to install</button>
      )}
    </div>
  );
}
