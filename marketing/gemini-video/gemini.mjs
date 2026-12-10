// Small helper for Google's Gemini API (OpenAI-compatible endpoint, key sent as Bearer).
// In cloud sessions the key is injected by the network proxy; locally set GEMINI_API_KEY.
const BASE = "https://generativelanguage.googleapis.com/v1beta/openai";
const KEY = process.env.GEMINI_API_KEY || "proxy-injected";

export async function chat(model, messages, extra = {}) {
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`${BASE}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages, ...extra }),
    });
    const j = await r.json();
    const err = Array.isArray(j) ? j[0]?.error : j.error;
    if (!err) return j.choices[0].message;
    // Busy model or per-minute limits: wait and retry. Daily / billing limits: stop with the reason.
    const busy = r.status === 503 || (r.status === 429 && !/per day|billing/i.test(JSON.stringify(err)));
    if (busy && attempt < 6) { await new Promise((s) => setTimeout(s, 20000 * attempt)); continue; }
    throw new Error(`Gemini ${r.status}: ${err.message?.split("\n")[0]}`);
  }
}
