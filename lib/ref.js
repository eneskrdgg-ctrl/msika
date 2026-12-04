// Where a visitor came from (first touch, kept 60 days), so the admin can see
// which channel brings members and listings. Links: getmsika.com/?ref=tiktok
const KEY = "msika:ref";
const DAY = 86400000;
const clean = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 30);

function fromReferrer() {
  try {
    const h = new URL(document.referrer).hostname;
    if (!h || h.endsWith("getmsika.com")) return "";
    for (const [k, v] of [["tiktok", "tiktok"], ["facebook", "facebook"], ["fb.", "facebook"], ["instagram", "instagram"], ["whatsapp", "whatsapp"], ["wa.me", "whatsapp"], ["google", "google"], ["bing", "bing"], ["t.co", "x"], ["twitter", "x"], ["youtube", "youtube"]]) {
      if (h.includes(k)) return v;
    }
    return "web-" + clean(h.replace(/^www\./, "").split(".")[0]);
  } catch { return ""; }
}

export function captureRef() {
  try {
    const old = JSON.parse(localStorage.getItem(KEY) || "null");
    if (old && Date.now() - old.at < 60 * DAY) return;
    const q = new URLSearchParams(location.search);
    let src = clean(q.get("ref") || q.get("utm_source"));
    if (!src && q.get("fbclid")) src = "facebook";
    if (!src && q.get("ttclid")) src = "tiktok";
    if (!src && q.get("gclid")) src = "google-ads";
    if (!src) src = fromReferrer();
    if (src) localStorage.setItem(KEY, JSON.stringify({ src, at: Date.now() }));
  } catch {}
}

export function getRef() {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) || "null");
    return r && r.src ? clean(r.src) : "direct";
  } catch { return "direct"; }
}

/** After joining: tell the server where this member came from (it ignores repeats). */
export async function saveRef(pb) {
  try {
    if (!pb.authStore.isValid) return;
    await fetch("/server/ref", { method: "POST", headers: { "content-type": "application/json", authorization: pb.authStore.token }, body: JSON.stringify({ src: getRef() }) });
  } catch {}
}
