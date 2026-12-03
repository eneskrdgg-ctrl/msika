// WhatsApp Cloud API webhook.
// GET: Meta's one-time subscription check. POST: incoming messages; "MSIKA 123456" verifies the sender's number.
import { getAdmin } from "@/lib/server/admin";
import { signatureOk, waReply, waConfigured } from "@/lib/server/whatsapp";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const u = new URL(req.url);
  if (u.searchParams.get("hub.mode") === "subscribe" && process.env.WA_VERIFY_TOKEN && u.searchParams.get("hub.verify_token") === process.env.WA_VERIFY_TOKEN) {
    return new Response(u.searchParams.get("hub.challenge") || "", { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

const nowPb = () => new Date().toISOString().replace("T", " ");

async function handle(admin, msg, value) {
  // The sender's number is normally msg.from; with WhatsApp usernames it can come only in value.contacts.
  const contact = (value?.contacts || []).find((c) => !msg.from_user_id || c.user_id === msg.from_user_id) || (value?.contacts || [])[0];
  const from = String(msg.from || contact?.wa_id || "").replace(/\D/g, "");
  if (!from) {
    // WhatsApp keeps this person's number private (username / business-scoped id only), so we can't verify it.
    const uid = msg.from_user_id || contact?.user_id;
    console.log("wa webhook: number hidden by WhatsApp", JSON.stringify({ hasUserId: !!uid }));
    const t = msg.type === "text" ? String(msg.text?.body || "") : "";
    const code = (t.match(/(?:^|\D)(\d{6})(?!\d)/) || [])[1];
    if (code) {
      const C = admin.collection("phone_codes");
      const hit = await C.getList(1, 1, { filter: admin.filter("code = {:c} && expires >= {:n}", { c: code, n: nowPb() }), sort: "-created" });
      if (hit.items[0]) await C.update(hit.items[0].id, { note: "hidden" });
    }
    if (uid) await waReply({ userId: uid }, "Thanks! Because your WhatsApp has a username, WhatsApp hides your phone number from businesses, so we can't confirm it.\n\nTo verify: open WhatsApp → Settings → Profile → Username, remove it, then tap \"Verify with WhatsApp\" on getmsika.com again. You can add your username back afterwards.\n\nYour Msika account works either way.");
    return;
  }
  const text = msg.type === "text" ? String(msg.text?.body || "") : String(msg.button?.text || msg.interactive?.button_reply?.title || "");
  // Some keyboards send other digit sets (e.g. Arabic-Indic); turn them into 0-9 first.
  const plain = text.replace(/[\u0660-\u0669\u06f0-\u06f9\uff10-\uff19]/g, (ch) => String((ch.charCodeAt(0) & 0xf) % 10));
  const m = plain.match(/(?:^|\D)(\d{6})(?!\d)/);
  console.log("wa webhook: message", JSON.stringify({ type: msg.type, cc: from.slice(0, 3), hasCode: !!m }));
  if (!m) {
    await waReply(from, "Hi from Msika 👋 This number is only for checking phone numbers. To chat with a seller, use the Messages page on getmsika.com.");
    return;
  }
  const C = admin.collection("phone_codes");
  const hit = await C.getList(1, 1, { filter: admin.filter("code = {:c} && expires >= {:n}", { c: m[1], n: nowPb() }), sort: "-created" });
  const rec = hit.items[0];
  if (!rec) {
    console.log("wa webhook: code not found or expired");
    await waReply(from, "That code didn't work or has expired. Tap \"Verify with WhatsApp\" on getmsika.com again to get a new one.");
    return;
  }
  const phone = "+" + from;
  const U = admin.collection("users");
  // One number belongs to one account: un-verify anyone else who verified this number before.
  // (Filter on the number alone: the host's firewall blocks "x = .. && id != ..".)
  const others = await U.getFullList({ filter: admin.filter("verified_phone = {:p}", { p: phone }), fields: "id" });
  for (const o of others) if (o.id !== rec.user) await U.update(o.id, { phone_verified: false, verified_phone: "" });
  await U.update(rec.user, { phone_verified: true, verified_phone: phone });
  const K = admin.collection("contacts");
  // The number can sit on only one account (unique index): take it off anyone else who typed it in.
  const typed = await K.getFullList({ filter: admin.filter("phone = {:p}", { p: phone }), fields: "id" });
  for (const o of typed) if (o.id !== rec.user) await K.update(o.id, { phone: "" }).catch(() => {});
  try { await K.update(rec.user, { phone }); } catch { await K.create({ id: rec.user, user: rec.user, phone }).catch(() => {}); }
  const all = await C.getFullList({ filter: admin.filter("user = {:u}", { u: rec.user }), fields: "id" });
  for (const c of all) await C.delete(c.id).catch(() => {});
  await waReply(from, "✅ Your phone number is verified on Msika. You can go back to the site now.");
}

export async function POST(req) {
  const raw = await req.text();
  if (!waConfigured()) return new Response("Forbidden", { status: 403 });
  if (!signatureOk(raw, req.headers.get("x-hub-signature-256"))) {
    console.error("wa webhook: bad signature (check WA_APP_SECRET)");
    return new Response("Forbidden", { status: 403 });
  }
  let body = {};
  try { body = JSON.parse(raw); } catch { return new Response("ok"); }
  const n = (body.entry || []).reduce((a, e) => a + (e.changes || []).reduce((b, c) => b + (c.value?.messages?.length || 0), 0), 0);
  console.log("wa webhook: received", n, "message(s)");
  // Delivery reports for our replies: log failures so they show in the runtime log.
  for (const entry of body.entry || []) for (const ch of entry.changes || []) for (const st of ch.value?.statuses || []) {
    if (st.status === "failed" || st.errors) console.error("wa status:", st.status, JSON.stringify(st.errors || []).slice(0, 400));
    else console.log("wa status:", st.status);
  }
  const admin = await getAdmin().catch(() => null);
  if (!admin) return new Response("retry", { status: 503 });
  for (const entry of body.entry || []) for (const ch of entry.changes || []) for (const msg of ch.value?.messages || []) {
    try { await handle(admin, msg, ch.value); } catch (e) { console.error("wa webhook:", e && e.status, e && JSON.stringify(e.response || e.message)); }
  }
  return new Response("ok");
}
