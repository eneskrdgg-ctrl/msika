// Server-only: WhatsApp Cloud API helpers for "message us to verify" phone checks.
// Members send "MSIKA 123456" to our number; replies inside that chat are free.
import "server-only";
import crypto from "node:crypto";

export function waConfigured() {
  return !!(process.env.WA_NUMBER && process.env.WA_PHONE_NUMBER_ID && process.env.WA_TOKEN && process.env.WA_APP_SECRET && process.env.WA_VERIFY_TOKEN);
}

export const waNumber = () => String(process.env.WA_NUMBER || "").replace(/\D/g, "");

/** Checks Meta's X-Hub-Signature-256 header against the raw request body. */
export function signatureOk(raw, header) {
  const secret = process.env.WA_APP_SECRET;
  if (!secret || !header || !header.startsWith("sha256=")) return false;
  const want = Buffer.from(crypto.createHmac("sha256", secret).update(raw).digest("hex"));
  const got = Buffer.from(header.slice(7));
  return want.length === got.length && crypto.timingSafeEqual(want, got);
}

/** Calls the Graph API with the server token; returns { status, body }. */
export async function waGraph(path, method = "GET", body) {
  const res = await fetch("https://graph.facebook.com/v21.0/" + path, {
    method,
    headers: { authorization: "Bearer " + process.env.WA_TOKEN, ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  }).catch((e) => ({ status: 0, json: async () => ({ error: String(e) }) }));
  let json = null;
  try { json = await res.json(); } catch {}
  return { status: res.status, body: json };
}

/** Replies inside the member's chat. `to` is a phone number, or { userId } when WhatsApp hides the number. */
export async function waReply(to, body) {
  const url = `https://graph.facebook.com/v21.0/${process.env.WA_PHONE_NUMBER_ID}/messages`;
  const who = typeof to === "object" && to.userId ? { recipient: to.userId } : { to };
  const res = await fetch(url, {
    method: "POST",
    headers: { authorization: "Bearer " + process.env.WA_TOKEN, "content-type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", ...who, type: "text", text: { body } }),
  }).catch(() => null);
  if (!res || !res.ok) console.error("wa reply failed:", res && res.status, res && (await res.text().catch(() => "")).slice(0, 300));
  else console.log("wa reply accepted");
  return !!(res && res.ok);
}
