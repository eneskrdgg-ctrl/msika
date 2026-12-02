// POST /server/wa/start — a signed-in member asks for a verification code.
// Returns a wa.me link that opens WhatsApp with "MSIKA <code>" ready to send.
import crypto from "node:crypto";
import PocketBase from "pocketbase";
import { getAdmin } from "@/lib/server/admin";
import { waConfigured, waNumber } from "@/lib/server/whatsapp";
import { SITE_URL } from "@/lib/labels";

export const dynamic = "force-dynamic";

export async function POST(req) {
  if (!waConfigured()) return Response.json({ error: "WhatsApp checks aren't switched on yet." }, { status: 503 });
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const me = new PocketBase((process.env.PB_URL || SITE_URL).replace(/\/$/, ""));
  me.authStore.save(token, null);
  let user;
  try { user = (await me.collection("users").authRefresh()).record; } catch { return Response.json({ error: "Sign in first." }, { status: 401 }); }
  const admin = await getAdmin().catch(() => null);
  if (!admin) return Response.json({ error: "Try again in a minute." }, { status: 503 });

  const C = admin.collection("phone_codes");
  // At most 5 codes an hour per member.
  const hourAgo = new Date(Date.now() - 3600e3).toISOString().replace("T", " ");
  const recent = await C.getList(1, 1, { filter: admin.filter("user = {:u} && created >= {:t}", { u: user.id, t: hourAgo }), fields: "id" });
  if (recent.totalItems >= 5) return Response.json({ error: "Too many tries. Wait an hour and try again." }, { status: 429 });

  const code = String(crypto.randomInt(100000, 1000000));
  const expires = new Date(Date.now() + 15 * 60e3).toISOString().replace("T", " ");
  await C.create({ user: user.id, code, expires });
  const text = `MSIKA ${code}`;
  return Response.json({ code, text, link: `https://wa.me/${waNumber()}?text=${encodeURIComponent(text)}`, number: waNumber() });
}
