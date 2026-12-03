// POST /server/check-contact  { email?, phone? }  → { email: "ok"|"taken"|"invalid", phone: ... }
// Lets the sign-up and profile forms say "already in use" before saving.
// A signed-in caller's own email/number never counts as taken.
import PocketBase from "pocketbase";
import { getAdmin } from "@/lib/server/admin";
import { SITE_URL, normalisePhone } from "@/lib/labels";

export const dynamic = "force-dynamic";

// Simple per-IP limit so the endpoint can't be used to sweep through numbers.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const h = (hits.get(ip) || []).filter((t) => now - t < 10 * 60e3);
  h.push(now);
  hits.set(ip, h);
  if (hits.size > 5000) hits.clear();
  return h.length > 40;
}

async function me(req) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const pb = new PocketBase((process.env.PB_URL || SITE_URL).replace(/\/$/, ""));
  pb.authStore.save(token, null);
  try { return (await pb.collection("users").authRefresh()).record; } catch { return null; }
}

export async function POST(req) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "x";
  if (limited(ip)) return Response.json({ error: "Too many tries. Wait a few minutes." }, { status: 429 });
  let b = {};
  try { b = await req.json(); } catch {}
  const admin = await getAdmin().catch(() => null);
  if (!admin) return Response.json({ error: "unavailable" }, { status: 503 });
  const self = await me(req);
  const out = {};

  if (b.email != null) {
    const em = String(b.email).trim().toLowerCase().slice(0, 200);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) out.email = "invalid";
    else {
      const r = await admin.collection("users").getList(1, 2, { filter: admin.filter("email = {:e}", { e: em }), fields: "id" });
      out.email = r.items.some((u) => !self || u.id !== self.id) ? "taken" : "ok";
    }
  }

  if (b.phone != null) {
    const d = normalisePhone(b.phone);
    if (!d) out.phone = "invalid";
    else {
      const p = "+" + d;
      const [c, v] = await Promise.all([
        admin.collection("contacts").getList(1, 2, { filter: admin.filter("phone = {:p}", { p }), fields: "id" }),
        admin.collection("users").getList(1, 2, { filter: admin.filter("verified_phone = {:p}", { p }), fields: "id" }),
      ]);
      const ids = [...c.items, ...v.items].map((x) => x.id);
      out.phone = ids.some((id) => !self || id !== self.id) ? "taken" : "ok";
    }
  }
  return Response.json(out);
}
