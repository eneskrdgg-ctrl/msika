// POST /server/shop — a signed-in member changes account type.
//   { shop: true, name, town, area, address } opens a shop: needs a WhatsApp-verified phone and the
//     shop's name and address. No manual approval; the admin can take the shop badge away later.
//   { shop: false } goes back to a private seller (one-off items, 60 days, PRIVATE_LIMIT live listings).
import PocketBase from "pocketbase";
import { getAdmin } from "@/lib/server/admin";
import { setShop } from "@/lib/server/shop";
import { SITE_URL, TOWN_LABEL } from "@/lib/labels";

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
  let profile = null;
  if (body.shop) {
    if (!user.phone_verified) return Response.json({ error: "Verify your phone with WhatsApp first, then open your shop account." }, { status: 400 });
    const clean = (v, max) => String(v || "").replace(/\s+/g, " ").trim().slice(0, max);
    const name = clean(body.name, 60), area = clean(body.area, 60), address = clean(body.address, 160), town = String(body.town || "");
    if (name.length < 2) return Response.json({ error: "Enter your shop's name." }, { status: 400 });
    if (!TOWN_LABEL[town]) return Response.json({ error: "Choose the town your shop is in." }, { status: 400 });
    if (!area) return Response.json({ error: "Choose or type the area." }, { status: 400 });
    if (address.length < 5) return Response.json({ error: "Enter the street, building or landmark." }, { status: 400 });
    profile = { name, town, area, shop_address: address };
  }
  if (!!user.is_shop === body.shop && !profile) return Response.json({ is_shop: body.shop });
  const admin = await getAdmin().catch(() => null);
  if (!admin) return Response.json({ error: "Try again in a minute." }, { status: 503 });
  try {
    const u = await setShop(admin, user.id, body.shop, profile);
    console.log("account type", user.id, body.shop ? "shop" : "private");
    return Response.json({ is_shop: !!u.is_shop });
  } catch (e) {
    console.error("shop switch", e && e.status, e && e.message);
    return Response.json({ error: "Couldn't change your account type. Try again." }, { status: 500 });
  }
}
