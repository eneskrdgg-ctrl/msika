// POST /server/wa/status — has WhatsApp told us it hides this member's number? { hidden: bool }
import PocketBase from "pocketbase";
import { getAdmin } from "@/lib/server/admin";
import { SITE_URL } from "@/lib/labels";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const me = new PocketBase((process.env.PB_URL || SITE_URL).replace(/\/$/, ""));
  me.authStore.save(token, null);
  let user;
  try { user = (await me.collection("users").authRefresh()).record; } catch { return Response.json({ error: "Sign in first." }, { status: 401 }); }
  const admin = await getAdmin().catch(() => null);
  if (!admin) return Response.json({ hidden: false });
  const r = await admin.collection("phone_codes").getList(1, 1, { filter: admin.filter("user = {:u}", { u: user.id }), sort: "-created", fields: "note" }).catch(() => ({ items: [] }));
  return Response.json({ hidden: r.items[0]?.note === "hidden" });
}
