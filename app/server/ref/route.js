// POST /server/ref { src } (signed in) → records which channel a new member came from.
// signup_source is a hidden field, so only the server can write it. Set once, only
// within a day of joining.
import PocketBase from "pocketbase";
import { getAdmin } from "@/lib/server/admin";
import { SITE_URL } from "@/lib/labels";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ ok: false }, { status: 401 });
  let b = {};
  try { b = await req.json(); } catch {}
  const src = String(b.src || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 30) || "direct";
  const pb = new PocketBase((process.env.PB_URL || SITE_URL).replace(/\/$/, ""));
  pb.authStore.save(token, null);
  let user;
  try { user = (await pb.collection("users").authRefresh()).record; } catch { return Response.json({ ok: false }, { status: 401 }); }
  const admin = await getAdmin().catch(() => null);
  if (!admin) return Response.json({ ok: false }, { status: 503 });
  const u = await admin.collection("users").getOne(user.id, { fields: "id,signup_source,created" });
  const fresh = Date.now() - Date.parse(String(u.created).replace(" ", "T")) < 86400000;
  if (!u.signup_source && fresh) await admin.collection("users").update(u.id, { signup_source: src });
  return Response.json({ ok: true });
}
