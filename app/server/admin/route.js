// POST /server/admin  { action, ... }  — the moderation desk behind /admin.
// The caller sends their own sign-in token; only members with is_admin = true get through.
// The work itself is done with the server-only superuser client.
import PocketBase from "pocketbase";
import { getAdmin } from "@/lib/server/admin";
import { SITE_URL } from "@/lib/labels";
import { waGraph } from "@/lib/server/whatsapp";

export const dynamic = "force-dynamic";

const ID = /^[a-z0-9]{15}$/;
const LISTING_FIELDS = "id,title,price,is_free,town,category,subcategory,status,hidden,pending,featured,created,refreshed_at,seller,photos,collectionId,expand.seller.id,expand.seller.name";
const USER_FIELDS = "id,name,email,town,banned,trusted,is_shop,is_admin,created,verified,phone_verified";

async function whoIs(req) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const me = new PocketBase((process.env.PB_URL || SITE_URL).replace(/\/$/, ""));
  me.authStore.save(token, null);
  try {
    const r = (await me.collection("users").authRefresh()).record;
    return r && r.is_admin && !r.banned ? r : null;
  } catch { return null; }
}

const pick = (src, keys) => Object.fromEntries(keys.filter((k) => typeof src[k] === "boolean").map((k) => [k, src[k]]));
const term = (q) => String(q || "").trim().slice(0, 60);

export async function POST(req) {
  const me = await whoIs(req);
  if (!me) return Response.json({ error: "not_allowed" }, { status: 403 });
  const admin = await getAdmin().catch(() => null);
  if (!admin) return Response.json({ error: "admin_off" }, { status: 503 });
  let b = {};
  try { b = await req.json(); } catch {}
  const L = admin.collection("listings");
  const U = admin.collection("users");
  const R = admin.collection("reports");

  try {
    switch (b.action) {
      case "stats": {
        const count = (col, filter) => admin.collection(col).getList(1, 1, { filter, fields: "id" }).then((r) => r.totalItems).catch(() => 0);
        const [users, active, sold, pending, hidden, reports] = await Promise.all([
          count("users", ""), count("listings", 'status = "active" && hidden = false && pending = false'),
          count("listings", 'status = "sold"'), count("listings", "pending = true"), count("listings", "hidden = true"), count("reports", 'status = "new"'),
        ]);
        // Members and listings per channel (users.signup_source, set from ?ref= on first visit).
        const sources = {};
        try {
          const [us, ls] = await Promise.all([
            admin.collection("users").getFullList({ fields: "id,signup_source,created", batch: 500 }),
            L.getFullList({ fields: "seller", batch: 500 }),
          ]);
          const by = {};
          const since = Date.now() - 30 * 86400000;
          for (const u of us) {
            const k = u.signup_source || "unknown";
            by[u.id] = k;
            const o = (sources[k] ||= { members: 0, recent: 0, listings: 0 });
            o.members++;
            if (Date.parse(u.created.replace(" ", "T")) > since) o.recent++;
          }
          for (const l of ls) { const k = by[l.seller]; if (k) sources[k].listings++; }
        } catch {}
        return Response.json({ users, active, sold, pending, hidden, reports, sources });
      }
      case "pending": {
        const r = await L.getList(1, 50, { filter: "pending = true", sort: "-created", expand: "seller", fields: LISTING_FIELDS });
        return Response.json(r);
      }
      case "listings": {
        const q = term(b.q);
        const filter = ID.test(q.toLowerCase()) ? admin.filter("id = {:id}", { id: q.toLowerCase() }) : q ? admin.filter("title ~ {:q}", { q }) : "";
        const r = await L.getList(Math.max(1, b.page | 0), 30, { filter, sort: "-created", expand: "seller", fields: LISTING_FIELDS });
        return Response.json(r);
      }
      case "updateListing": {
        if (!ID.test(String(b.id))) break;
        const data = pick(b.data || {}, ["featured", "hidden", "pending"]);
        if (!Object.keys(data).length) break;
        return Response.json(await L.update(b.id, data, { fields: LISTING_FIELDS }));
      }
      case "reports": {
        const status = ["new", "reviewed", "actioned", "dismissed"].includes(b.status) ? b.status : "new";
        const r = await R.getList(1, 50, { filter: admin.filter("status = {:s}", { s: status }), sort: "-created", expand: "listing,reporter",
          fields: "id,reason,details,status,created,listing,expand.listing.id,expand.listing.title,expand.listing.hidden,expand.reporter.id,expand.reporter.name" });
        return Response.json(r);
      }
      case "updateReport": {
        if (!ID.test(String(b.id)) || !["new", "reviewed", "actioned", "dismissed"].includes(b.status)) break;
        return Response.json(await R.update(b.id, { status: b.status }));
      }
      case "users": {
        const q = term(b.q);
        const filter = ID.test(q.toLowerCase()) ? admin.filter("id = {:id}", { id: q.toLowerCase() }) : q ? admin.filter("(name ~ {:q} || email ~ {:q})", { q }) : "";
        const r = await U.getList(Math.max(1, b.page | 0), 30, { filter, sort: "-created", fields: USER_FIELDS });
        return Response.json(r);
      }
      case "updateUser": {
        if (!ID.test(String(b.id))) break;
        const data = pick(b.data || {}, ["banned", "trusted", "is_shop"]);
        if (!Object.keys(data).length) break;
        if (b.id === me.id && data.banned) return Response.json({ error: "You can't ban yourself." }, { status: 400 });
        const u = await U.update(b.id, data, { fields: USER_FIELDS });
        // A banned member's listings come off the site; un-banning leaves them hidden for a manual check.
        if (data.banned) {
          const mine = await L.getFullList({ filter: admin.filter("seller = {:s} && hidden = false", { s: b.id }), fields: "id" });
          for (const l of mine) await L.update(l.id, { hidden: true });
        }
        // Turning a member into a shop (or back) switches all their listings between stock and one-off items.
        if (typeof data.is_shop === "boolean") {
          const theirs = await L.getFullList({ filter: admin.filter("seller = {:s}", { s: b.id }), fields: "id,status,stock" });
          for (const l of theirs) {
            const upd = { stock: data.is_shop };
            if (data.is_shop && l.status === "sold") upd.status = "out_of_stock";
            if (!data.is_shop && l.status === "out_of_stock") upd.status = "sold";
            if (l.stock !== data.is_shop || upd.status) await L.update(l.id, upd);
          }
        }
        return Response.json(u);
      }
      case "waCheck": {
        // WhatsApp health check; with fix: true also subscribes the app to the WhatsApp account's webhooks.
        const pid = process.env.WA_PHONE_NUMBER_ID;
        if (!pid || !process.env.WA_TOKEN) return Response.json({ error: "WhatsApp is not set up" }, { status: 503 });
        const phone = await waGraph(`${pid}?fields=display_phone_number,verified_name,status,name_status,code_verification_status,platform_type,quality_rating,throughput`);
        const waba = /^\d{5,20}$/.test(String(b.waba || "")) ? String(b.waba) : "";
        let subscribed = null, fixed = null;
        if (waba) {
          if (b.fix) fixed = await waGraph(`${waba}/subscribed_apps`, "POST");
          subscribed = await waGraph(`${waba}/subscribed_apps`);
        }
        return Response.json({ phone, subscribed, fixed });
      }
      case "settings": {
        const r = await admin.collection("settings").getList(1, 1);
        return Response.json(r.items[0] || { require_approval: false, announcement: "" });
      }
      case "updateSettings": {
        const data = {};
        if (typeof b.data?.require_approval === "boolean") data.require_approval = b.data.require_approval;
        if (typeof b.data?.require_verified === "boolean") data.require_verified = b.data.require_verified;
        if (typeof b.data?.announcement === "string") data.announcement = b.data.announcement.trim().slice(0, 300);
        const S = admin.collection("settings");
        const cur = (await S.getList(1, 1)).items[0];
        return Response.json(cur ? await S.update(cur.id, data) : await S.create(data));
      }
    }
  } catch (e) {
    return Response.json({ error: (e && e.message) || "failed" }, { status: (e && e.status) || 500 });
  }
  return Response.json({ error: "bad_request" }, { status: 400 });
}
