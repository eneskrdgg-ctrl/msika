// Website sign-ins end after 5 minutes without activity, unless the member ticked "Keep me signed in".
// The Android app always keeps members signed in.
export const IDLE_LIMIT = 5 * 60 * 1000;
const KEY = "msika:last-active";

export function inApp() {
  try {
    if (sessionStorage.getItem("msika:app") === "1") return true;
    const app = new URLSearchParams(location.search).get("source") === "app"
      || document.referrer.startsWith("android-app://")
      || window.matchMedia("(display-mode: standalone)").matches
      || window.matchMedia("(display-mode: fullscreen)").matches
      || navigator.standalone === true;
    if (app) sessionStorage.setItem("msika:app", "1");
    return app;
  } catch { return false; }
}
// "Keep me signed in": the member chose to stay signed in on this device.
const REMEMBER = "msika:remember";
export const remembered = () => { try { return localStorage.getItem(REMEMBER) === "1"; } catch { return false; } };
export const setRemember = (on) => { try { on ? localStorage.setItem(REMEMBER, "1") : localStorage.removeItem(REMEMBER); } catch {} };
export const lastActive = () => { try { return Number(localStorage.getItem(KEY)) || 0; } catch { return 0; } };
export const markActive = (t = Date.now()) => { try { localStorage.setItem(KEY, String(t)); } catch {} };
/** True when this website visit has been idle too long and should be signed out. */
export function idleExpired() {
  if (inApp() || remembered()) return false;
  const seen = lastActive();
  return !!seen && Date.now() - seen > IDLE_LIMIT;
}
