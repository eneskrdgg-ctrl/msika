// The one data module: every call to the PocketBase backend goes through here.
import PocketBase from "pocketbase";
import { idleExpired, markActive } from "./idle";
import { SITE_URL, cutoffDate, ATTRS, attrsFor } from "./labels";

const SERVER_URL = (process.env.PB_URL || SITE_URL).replace(/\/$/, "");

function origin() {
  if (typeof window === "undefined") return SERVER_URL;
  if (process.env.NODE_ENV === "development") return process.env.NEXT_PUBLIC_PB_URL || SITE_URL;
  return window.location.origin;
}

let browserClient = null;

/** Browser: one shared client that carries the visitor's sign-in. Server: a fresh anonymous client per call. */
export function getPB() {
  if (typeof window === "undefined") {
    const pb = new PocketBase(origin());
    pb.autoCancellation(false);
    return pb;
  }
  if (!browserClient) {
    browserClient = new PocketBase(origin());
    browserClient.autoCancellation(false);
    if (browserClient.authStore.isValid && idleExpired()) { browserClient.authStore.clear(); markActive(0); }
  }
  return browserClient;
}

export const PAGE_SIZE = 24;

export const LIST_FIELDS = "id,collectionId,collectionName,seller,title,price,is_free,negotiable,town,area,photos,status,condition,created,refreshed_at,featured,lat,lng,category,subcategory,attrs,stock";

/** The base filter for anything shown to the public: live, approved, not expired.
 *  Shop stock (stock = true) never expires; it comes off when the shop marks it out of stock.
 *  The OR group comes first, as the host's firewall needs. */
export function publicBase(pb) {
  return pb.filter('(stock = true || refreshed_at >= {:cutoff}) && status = "active" && hidden = false && pending = false', { cutoff: cutoffDate() });
}
const LIVE = 'status = "active" && hidden = false && pending = false';

/** Build the listings filter from browse params. Values always go through pb.filter. */
export function listingsFilter(pb, p = {}) {
  // The host's firewall rejects a quoted value followed by an OR group ("x" && (a || b)),
  // and two OR groups, so at most one OR group is used and it always comes first.
  const parts = [];
  const params = {};
  // Shop stock never expires, so "anyone" needs the (stock || fresh) OR group, and it must come first;
  // the search then matches titles only (two OR groups trip the firewall). Shops-only and private-only
  // need no OR, so the search's own OR group goes first there.
  let base;
  if (p.stype === "shop") base = "stock = true && " + LIVE;
  else if (p.stype === "private") { base = "stock = false && refreshed_at >= {:cutoff} && " + LIVE; params.cutoff = cutoffDate(); }
  else { base = "(stock = true || refreshed_at >= {:cutoff}) && " + LIVE; params.cutoff = cutoffDate(); p = { ...p, qSimple: true }; parts.push(base); }
  if (p.q) {
    // Every word must appear somewhere in the title (any order); "chargers" also finds "charger".
    const words = String(p.q).slice(0, 80).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1).slice(0, 5)
      .map((w) => (w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w));
    if (!words.length) words.push(String(p.q).slice(0, 80));
    words.forEach((w, i) => {
      parts.push(i === 0 && !p.qSimple ? "(title ~ {:q0} || area ~ {:q0})" : `title ~ {:q${i}}`);
      params["q" + i] = w;
    });
  }
  if (p.stype === "shop" || p.stype === "private") parts.push(base);
  if (p.category) { parts.push("category = {:category}"); params.category = p.category; }
  if (p.sub) { parts.push("subcategory = {:sub}"); params.sub = p.sub; }
  if (p.town) { parts.push("town = {:town}"); params.town = p.town; }
  if (p.free) parts.push("is_free = true");
  if (p.cond) { parts.push("condition = {:cond}"); params.cond = p.cond; }
  if (p.days) { parts.push("refreshed_at >= {:since}"); params.since = new Date(Date.now() - Number(p.days) * 86400000).toISOString().replace("T", " "); }
  const min = parseInt(p.min, 10);
  const max = parseInt(p.max, 10);
  if (min > 0) { parts.push("price >= {:min}"); params.min = min; }
  // "Lowest price" skips listings without a price (free and ask-for-price), which would all sort first.
  else if (p.sort === "low" && !p.free && !p.ask) parts.push("price > 0");
  if (max > 0) { parts.push("price <= {:max}"); params.max = max; }
  if (p.seller) { parts.push("seller = {:seller}"); params.seller = p.seller; }
  if (p.ask) parts.push("is_free = false && price = 0");
  if (p.category && p.attrs) {
    for (const d of attrsFor(p.category, p.sub)) {
      if (!d.filter) continue;
      if (d.filter === "range") {
        const lo = parseInt(p.attrs[d.key + "_min"], 10), hi = parseInt(p.attrs[d.key + "_max"], 10);
        if (lo > 0) { parts.push(`attrs.${d.key} >= {:${d.key}_min}`); params[d.key + "_min"] = lo; }
        if (hi > 0) { parts.push(`attrs.${d.key} <= {:${d.key}_max}`); params[d.key + "_max"] = hi; }
      } else if (p.attrs[d.key]) {
        parts.push(d.type === "select" ? `attrs.${d.key} = {:a_${d.key}}` : `attrs.${d.key} ~ {:a_${d.key}}`);
        params["a_" + d.key] = String(p.attrs[d.key]).slice(0, 60);
      }
    }
  }
  if (p.near) {
    const [lat, lng, km] = p.near;
    const dLat = km / 111, dLng = km / (111 * Math.cos((lat * Math.PI) / 180));
    // Listings without a pin carry their town's centre, so one box covers both.
    // (An OR of a box and "lat = 0" trips the host's firewall.)
    const r4 = (x) => Math.round(x * 10000) / 10000;
    parts.push("lat >= {:la1} && lat <= {:la2} && lng >= {:lo1} && lng <= {:lo2}");
    Object.assign(params, { la1: r4(lat - dLat), la2: r4(lat + dLat), lo1: r4(lng - dLng), lo2: r4(lng + dLng) });
  }
  return pb.filter(parts.join(" && "), params);
}

export function listingsSort(sort) {
  if (sort === "low") return "price,-refreshed_at";
  if (sort === "high") return "-price,-refreshed_at";
  return "-refreshed_at";
}

/** Retry once on a sleeping backend (503) or a dropped connection. */
export async function withRetry(fn) {
  try {
    return await fn();
  } catch (e) {
    if (e && (e.status === 503 || e.status === 0) && !e.isAbort) {
      await new Promise((r) => setTimeout(r, 1500));
      return fn();
    }
    throw e;
  }
}

/** Members marked as shops (brand-new stock, e.g. LightHouse). Public view, cached for five minutes. */
let shopCache = { at: 0, data: null };
export async function fetchShops() {
  if (shopCache.data && Date.now() - shopCache.at < 300000) return shopCache.data;
  try {
    const rows = await getPB().collection("shops").getFullList({ fields: "id,name,town,area,active", sort: "-active" });
    shopCache = { at: Date.now(), data: rows };
    return rows;
  } catch {
    return shopCache.data || [];
  }
}

/** Adds the shop ids a seller-type filter needs. */
export async function withShops(p) {
  if (!p.stype) return p;
  const shops = await fetchShops();
  return { ...p, shopIds: shops.map((s) => s.id) };
}

export async function fetchListings(params = {}, page = 1) {
  const pb = getPB();
  params = await withShops(params);
  const run = (p) => withRetry(() =>
    pb.collection("listings").getList(page, PAGE_SIZE, {
      filter: listingsFilter(pb, p),
      sort: listingsSort(p.sort),
      fields: LIST_FIELDS,
      skipTotal: false,
    })
  );
  try {
    return await run(params);
  } catch (e) {
    // A search the firewall dislikes: fall back to titles only.
    if (e && e.status === 403 && params.q && !params.qSimple) return run({ ...params, qSimple: true });
    throw e;
  }
}

export async function fetchListing(id) {
  const pb = getPB();
  try {
    return await withRetry(() => pb.collection("listings").getOne(id, { expand: "seller" }));
  } catch (e) {
    if (e && e.status === 404) return null;
    throw e;
  }
}

export async function fetchViews(id) {
  const pb = getPB();
  try {
    const r = await pb.collection("listing_view_counts").getOne(id);
    return Number(r.views) || 0;
  } catch {
    return 0;
  }
}

export async function fetchUser(id) {
  const pb = getPB();
  try {
    return await withRetry(() => pb.collection("users").getOne(id, { fields: "id,collectionId,collectionName,name,avatar,town,created,banned,trusted,phone_verified,is_shop" }));
  } catch (e) {
    if (e && e.status === 404) return null;
    throw e;
  }
}

export function photoURL(record, file, thumb) {
  if (!record || !file) return null;
  const col = record.collectionId || record.collectionName;
  // The CDN strips "?thumb=", so sized copies come from our own /img route instead.
  if (thumb) {
    const site = typeof window === "undefined" ? SITE_URL : window.location.origin;
    return `${site}/img/${col}/${record.id}/${thumb}/${encodeURIComponent(file)}`;
  }
  const base = typeof window === "undefined" ? SERVER_URL : origin();
  return `${base}/api/files/${col}/${record.id}/${encodeURIComponent(file)}`;
}

export function avatarURL(user) {
  if (!user || !user.avatar) return null;
  return photoURL(user, user.avatar, "100x100");
}

export function errorMessage(e, fallback = "Something went wrong. Check your connection and try again.") {
  if (!e) return fallback;
  if (e.status === 429) return "Too many tries. Please wait a few minutes and try again.";
  if (e.status === 0) return "You seem to be offline. Check your connection and try again.";
  const data = e.response && e.response.data;
  if (data && typeof data === "object") {
    const first = Object.values(data).find((v) => v && v.message);
    if (first) return first.message;
  }
  return fallback;
}

export async function fetchFeatured(limit = 8) {
  const pb = getPB();
  try {
    const r = await withRetry(() => pb.collection("listings").getList(1, limit, { filter: publicBase(pb) + " && featured = true", sort: "-refreshed_at", fields: LIST_FIELDS, skipTotal: true }));
    return r.items;
  } catch { return []; }
}

async function liveByIds(ids) {
  const pb = getPB();
  const cutoff = cutoffDate();
  const rows = await Promise.all(ids.map((id) => pb.collection("listings").getOne(id, { fields: LIST_FIELDS + ",hidden,pending" }).catch(() => null)));
  return rows.filter((l) => l && l.status === "active" && !l.hidden && !l.pending && (l.stock || String(l.refreshed_at) >= cutoff));
}

/** Newest listings, mixed so one category (or one big seller) doesn't fill the whole showcase. */
export async function fetchMixed(limit = 20) {
  const pb = getPB();
  try {
    const r = await withRetry(() => pb.collection("listings").getList(1, 400, { filter: listingsFilter(pb, {}), sort: listingsSort(), fields: LIST_FIELDS, skipTotal: true, requestKey: "home-mixed" }));
    const groups = new Map();
    for (const l of r.items) { const k = l.category + "|" + l.seller; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(l); }
    const lists = [...groups.values()];
    const out = [];
    for (let i = 0; out.length < limit && lists.some((g) => g.length > i); i++) for (const g of lists) if (g[i] && out.length < limit) out.push(g[i]);
    return out;
  } catch (e) { console.error("fetchMixed", e && e.status, e && e.message); return []; }
}

export async function fetchPopular(limit = 8) {
  const pb = getPB();
  try {
    const counts = await withRetry(() => pb.collection("listing_view_counts").getList(1, limit + 6, { sort: "-views", skipTotal: true }));
    return (await liveByIds(counts.items.map((c) => c.id))).slice(0, limit);
  } catch { return []; }
}

export async function fetchListingsByIds(ids) {
  const clean = ids.filter((x) => /^[a-z0-9]{15}$/.test(x)).slice(0, 12);
  if (!clean.length) return [];
  try { return await liveByIds(clean); } catch { return []; }
}

export async function fetchSettings() {
  const pb = getPB();
  try {
    const r = await pb.collection("settings").getList(1, 1, { skipTotal: true });
    return r.items[0] || { require_approval: false, announcement: "" };
  } catch { return { require_approval: false, announcement: "" }; }
}

export async function fetchRating(userId) {
  const pb = getPB();
  try {
    const r = await pb.collection("seller_ratings").getOne(userId);
    return { avg: Number(r.avg) || 0, count: Number(r.count) || 0 };
  } catch { return { avg: 0, count: 0 }; }
}

/* Per-category counts for the category tree. Cached for a minute per server process. */
let countCache = { at: 0, data: null };
export async function fetchCategoryCounts(categories, p = {}) {
  // With an active search or filter, count what that search would show in each category.
  const { category, sub, attrs, sort, page, ...rest } = p; // eslint-disable-line no-unused-vars
  const filtered = Object.keys(rest).length > 0;
  if (!filtered && countCache.data && Date.now() - countCache.at < 60000) return countCache.data;
  const pb = getPB();
  const base = filtered ? listingsFilter(pb, await withShops(rest)) : publicBase(pb);
  const pairs = await Promise.all(categories.map((c) =>
    pb.collection("listings").getList(1, 1, { filter: base + " && " + pb.filter("category = {:c}", { c }), fields: "id" })
      .then((r) => [c, r.totalItems]).catch(() => [c, null])));
  const data = Object.fromEntries(pairs);
  if (!filtered && pairs.every(([, n]) => n !== null)) countCache = { at: Date.now(), data };
  return data;
}

/** How many listings each home shortcut would show, so empty ones can be hidden. Cached for a minute. */
let quickCache = { at: 0, data: null };
export async function fetchQuickCounts() {
  if (quickCache.data && Date.now() - quickCache.at < 60000) return quickCache.data;
  const pb = getPB();
  const one = (p) => pb.collection("listings").getList(1, 1, { filter: listingsFilter(pb, p), fields: "id" }).then((r) => r.totalItems).catch(() => 0);
  const [free, days2] = await Promise.all([one({ free: "1" }), one({ days: "2" })]);
  const data = { free, days2 };
  quickCache = { at: Date.now(), data };
  return data;
}

/* Counts for a category's types, for the phone category picker. Cached for a minute per category. */
const subCountCache = new Map();
export async function fetchSubCounts(category, subs) {
  const hit = subCountCache.get(category);
  if (hit && Date.now() - hit.at < 60000) return hit.data;
  const pb = getPB();
  const base = publicBase(pb) + " && " + pb.filter("category = {:c}", { c: category });
  const pairs = await Promise.all(subs.map((sv) =>
    pb.collection("listings").getList(1, 1, { filter: base + " && " + pb.filter("subcategory = {:s}", { s: sv }), fields: "id" })
      .then((r) => [sv, r.totalItems]).catch(() => [sv, null])));
  const data = Object.fromEntries(pairs);
  if (pairs.every(([, n]) => n !== null)) subCountCache.set(category, { at: Date.now(), data });
  return data;
}

/* How many live listings of one type carry each brand/make. Cached for a minute. */
const brandCountCache = new Map();
export async function fetchBrandCounts(category, sub, key) {
  const ck = category + "/" + sub;
  const hit = brandCountCache.get(ck);
  if (hit && Date.now() - hit.at < 60000) return hit.data;
  const pb = getPB();
  const filter = publicBase(pb) + " && " + pb.filter("category = {:c} && subcategory = {:s}", { c: category, s: sub });
  const r = await pb.collection("listings").getList(1, 500, { filter, fields: "attrs", skipTotal: true });
  const data = {};
  for (const l of r.items) { const v = l.attrs && l.attrs[key]; if (v) data[v] = (data[v] || 0) + 1; }
  brandCountCache.set(ck, { at: Date.now(), data });
  return data;
}

/* Live listing counts by town and category, for the "for sale in <town>" pages. Cached for 10 minutes. */
let townCatCache = { at: 0, data: null };
export async function fetchTownCatCounts() {
  if (townCatCache.data && Date.now() - townCatCache.at < 10 * 60 * 1000) return townCatCache.data;
  const pb = getPB();
  const rows = await withRetry(() => pb.collection("listings").getFullList({ filter: publicBase(pb), fields: "town,category", batch: 1000 }));
  const data = { total: rows.length, town: {}, cat: {}, both: {} };
  for (const r of rows) {
    data.town[r.town] = (data.town[r.town] || 0) + 1;
    data.cat[r.category] = (data.cat[r.category] || 0) + 1;
    const k = r.town + "|" + r.category;
    data.both[k] = (data.both[k] || 0) + 1;
  }
  townCatCache = { at: Date.now(), data };
  return data;
}
export function countFor(counts, town, cat) {
  if (!counts) return 0;
  if (town && cat) return counts.both[town + "|" + cat] || 0;
  if (town) return counts.town[town] || 0;
  if (cat) return counts.cat[cat] || 0;
  return counts.total;
}
