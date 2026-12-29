// POST /server/shop { shop: true|false } — a signed-in member picks their account type:
// a private seller (one-off, second-hand items) or a shop (stock that doesn't run out after one sale).
import PocketBase from "pocketbase";
import { getAdmin } from "@/lib/server/admin";
import { setShop } from "@/lib/server/shop";
import { SITE_URL } from "@/lib/labels";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const me = new PocketBase((process.env.PB_URL || SITE_URL).replace(/\/$/, ""));
  me.authStore.save(token, null);
  let user;
  try { user = (await me.collection("users").authRefresh()).record; } catch { return Response.json({ error: "Sign in first." }, { status: 401 }); }
  if (user.banned) return Response.json({ error: "Your account can't do this." }, { status: 403 });
  let body = {};
  try { body = await req.json(); } catch {}
  if (typeof body.shop !== "boolean") return Response.json({ error: "Choose an account type." }, { status: 400 });
  if (body.shop && !user.verified && !user.phone_verified) return Response.json({ error: "Confirm your email or phone first, then switch to a shop account." }, { status: 400 });
  if (!!user.is_shop === body.shop) return Response.json({ is_shop: body.shop });
  const admin = await getAdmin().catch(() => null);
  if (!admin) return Response.json({ error: "Try again in a minute." }, { status: 503 });
  try {
    const u = await setShop(admin, user.id, body.shop);
    console.log("account type", user.id, body.shop ? "shop" : "private");
    return Response.json({ is_shop: !!u.is_shop });
  } catch (e) {
    console.error("shop switch", e && e.status, e && e.message);
    return Response.json({ error: "Couldn't change your account type. Try again." }, { status: 500 });
  }
}
