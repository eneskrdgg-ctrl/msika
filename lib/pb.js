// The one data module: every call to the PocketBase backend goes through here.
import PocketBase from "pocketbase";
import { SITE_URL } from "./labels";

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
  }
  return browserClient;
}

export const PAGE_SIZE = 24;

/** Build the listings filter from browse params. Values always go through pb.filter. */
export function listingsFilter(pb, p = {}) {
  const parts = ['status = "active"'];
  const params = {};
  if (p.q) {
    parts.push("(title ~ {:q} || description ~ {:q} || area ~ {:q})");
    params.q = String(p.q).slice(0, 80);
  }
  if (p.category) { parts.push("category = {:category}"); params.category = p.category; }
  if (p.town) { parts.push("town = {:town}"); params.town = p.town; }
  if (p.free) parts.push("is_free = true");
  const min = parseInt(p.min, 10);
  const max = parseInt(p.max, 10);
  if (min > 0) { parts.push("price >= {:min}"); params.min = min; }
  if (max > 0) { parts.push("price <= {:max}"); params.max = max; }
  if (p.seller) { parts.push("seller = {:seller}"); params.seller = p.seller; }
  return pb.filter(parts.join(" && "), params);
}

export function listingsSort(sort) {
  if (sort === "low") return "price,-created";
  if (sort === "high") return "-price,-created";
  return "-created";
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

export async function fetchListings(params = {}, page = 1) {
  const pb = getPB();
  return withRetry(() =>
    pb.collection("listings").getList(page, PAGE_SIZE, {
      filter: listingsFilter(pb, params),
      sort: listingsSort(params.sort),
      fields: "id,collectionId,collectionName,title,price,is_free,negotiable,town,area,photos,status,condition,created",
      skipTotal: false,
    })
  );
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
    return await withRetry(() => pb.collection("users").getOne(id, { fields: "id,collectionId,collectionName,name,avatar,town,phone,created,banned" }));
  } catch (e) {
    if (e && e.status === 404) return null;
    throw e;
  }
}

export function photoURL(record, file, thumb) {
  if (!record || !file) return null;
  const base = typeof window === "undefined" ? SERVER_URL : origin();
  const url = `${base}/api/files/${record.collectionId || record.collectionName}/${record.id}/${encodeURIComponent(file)}`;
  return thumb ? `${url}?thumb=${thumb}` : url;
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
