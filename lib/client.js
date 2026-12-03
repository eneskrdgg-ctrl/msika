"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { getPB } from "./pb";
import { setRemember } from "./idle";

/* ---------- auth ---------- */
let refreshed = false;
function subscribe(cb) {
  const pb = getPB();
  return pb.authStore.onChange(() => cb());
}
// The browser auth store parses localStorage on every read, so it returns a new object each
// time. useSyncExternalStore needs a stable snapshot, or React re-renders forever (error #185).
let snap = { key: "", val: null };
function snapshot() {
  const pb = getPB();
  if (!pb.authStore.isValid) { if (snap.key) snap = { key: "", val: null }; return null; }
  const r = pb.authStore.record;
  const key = pb.authStore.token + "|" + JSON.stringify(r);
  if (key !== snap.key) snap = { key, val: r };
  return snap.val;
}
export function useAuth() {
  const user = useSyncExternalStore(subscribe, snapshot, () => null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    const pb = getPB();
    if (!refreshed && pb.authStore.isValid) {
      refreshed = true;
      pb.collection("users").authRefresh().catch((e) => {
        if (e && (e.status === 401 || e.status === 403 || e.status === 404)) pb.authStore.clear();
      });
    }
  }, []);
  return { user, ready };
}
export function signOut() {
  setRemember(false);
  getPB().authStore.clear();
}

/* ---------- toast ---------- */
export function toast(message) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("msika:toast", { detail: String(message) }));
}

/* ---------- favourites (one load per page) ---------- */
let favCache = null; // Map listingId -> favourite record id
let favPromise = null;
const favListeners = new Set();
export function loadFavourites(userId) {
  if (!userId) { favCache = null; return Promise.resolve(new Map()); }
  if (favCache && favCache.user === userId) return Promise.resolve(favCache.map);
  if (!favPromise) {
    const pb = getPB();
    favPromise = pb.collection("favourites").getFullList({ fields: "id,listing", filter: pb.filter("user = {:u}", { u: userId }) })
      .then((rows) => {
        favCache = { user: userId, map: new Map(rows.map((r) => [r.listing, r.id])) };
        favPromise = null;
        favListeners.forEach((f) => f());
        return favCache.map;
      })
      .catch(() => { favPromise = null; return new Map(); });
  }
  return favPromise;
}
export function useFavourites() {
  const { user } = useAuth();
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    favListeners.add(f);
    if (user) loadFavourites(user.id);
    return () => favListeners.delete(f);
  }, [user]);
  const map = user && favCache && favCache.user === user.id ? favCache.map : new Map();
  return { user, map };
}
export async function toggleFavourite(userId, listingId) {
  const pb = getPB();
  const map = await loadFavourites(userId);
  if (map.has(listingId)) {
    const id = map.get(listingId);
    map.delete(listingId);
    favListeners.forEach((f) => f());
    try { await pb.collection("favourites").delete(id); } catch (e) { map.set(listingId, id); favListeners.forEach((f) => f()); throw e; }
    return false;
  }
  map.set(listingId, "pending");
  favListeners.forEach((f) => f());
  try {
    const rec = await pb.collection("favourites").create({ user: userId, listing: listingId });
    map.set(listingId, rec.id);
  } catch (e) {
    map.delete(listingId);
    favListeners.forEach((f) => f());
    throw e;
  }
  favListeners.forEach((f) => f());
  return true;
}

/* ---------- views ---------- */
export function viewerId() {
  try {
    let v = localStorage.getItem("msika:viewer");
    if (!v) {
      v = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/-/g, "");
      localStorage.setItem("msika:viewer", v);
    }
    return v;
  } catch {
    return null;
  }
}

/* ---------- photos ---------- */
function decode(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ src: img, w: img.naturalWidth, h: img.naturalHeight, done: () => URL.revokeObjectURL(url) });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("decode")); };
    img.src = url;
  }).catch(async () => {
    if (!window.createImageBitmap) throw new Error("decode");
    const b = await createImageBitmap(file);
    return { src: b, w: b.width, h: b.height, done: () => b.close && b.close() };
  });
}
function toBlob(canvas, q) {
  return new Promise((r) => canvas.toBlob((b) => r(b), "image/jpeg", q));
}
/** Shrink a phone photo to a JPEG of at most 1600 px and about 1 MB. */
export async function compressPhoto(file) {
  const im = await decode(file);
  try {
    if (!im.w || !im.h) throw new Error("decode");
    for (const [max, q] of [[1600, 0.82], [1280, 0.75], [1024, 0.68], [800, 0.6]]) {
      const sc = Math.min(1, max / Math.max(im.w, im.h));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(im.w * sc));
      c.height = Math.max(1, Math.round(im.h * sc));
      const x = c.getContext("2d");
      x.fillStyle = "#fff";
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(im.src, 0, 0, c.width, c.height);
      const blob = await toBlob(c, q);
      if (blob && blob.size <= 1100000) return new File([blob], "photo.jpg", { type: "image/jpeg" });
      if (blob && max === 800 && blob.size <= 3000000) return new File([blob], "photo.jpg", { type: "image/jpeg" });
    }
    throw new Error("too_big");
  } finally {
    im.done();
  }
}

export async function copyText(text, onFallback) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (onFallback) onFallback();
    return false;
  }
}

/* ---------- phone numbers (members only: the contacts collection) ---------- */
const phoneCache = new Map();
export function fetchPhone(userId) {
  if (!userId) return Promise.resolve("");
  if (!phoneCache.has(userId)) {
    phoneCache.set(userId, getPB().collection("contacts").getOne(userId, { fields: "phone" }).then((r) => r.phone || "").catch(() => { phoneCache.delete(userId); return ""; }));
  }
  return phoneCache.get(userId);
}
export async function savePhone(userId, phone) {
  const pb = getPB();
  phoneCache.delete(userId);
  try {
    return await pb.collection("contacts").update(userId, { phone });
  } catch (e) {
    if (e && e.status === 404) return pb.collection("contacts").create({ id: userId, user: userId, phone });
    throw e;
  }
}
export function usePhone(userId) {
  const [phone, setPhone] = useState(null);
  useEffect(() => { let on = true; if (userId) fetchPhone(userId).then((p) => on && setPhone(p)); return () => { on = false; }; }, [userId]);
  return phone;
}

/* ---------- "already in use" checks ---------- */
export const EMAIL_TAKEN = "This email is already in use. Please enter a different email address.";
export const PHONE_TAKEN = "This phone number is already in use. Please enter a different number.";
/** Asks the server whether an email and/or phone is free. Returns {} if the check can't run. */
export async function checkContact({ email, phone } = {}) {
  try {
    const pb = getPB();
    const headers = { "content-type": "application/json" };
    if (pb.authStore.isValid) headers.authorization = "Bearer " + pb.authStore.token;
    const body = {};
    if (email != null) body.email = email;
    if (phone != null) body.phone = phone;
    const r = await fetch("/server/check-contact", { method: "POST", headers, body: JSON.stringify(body) });
    return r.ok ? await r.json() : {};
  } catch { return {}; }
}
/** True when a save failed because the phone number is already on another account. */
export const phoneNotUnique = (e) => e && e.response?.data?.phone?.code === "validation_not_unique";

/* ---------- street address (private: only the member can read it) ---------- */
export async function fetchStreet(userId) {
  try { return (await getPB().collection("addresses").getOne(userId, { fields: "street" })).street || ""; } catch { return ""; }
}
export async function saveStreet(userId, street) {
  const pb = getPB();
  try { return await pb.collection("addresses").update(userId, { street }); }
  catch (e) {
    if (e && e.status === 404) return street ? pb.collection("addresses").create({ id: userId, user: userId, street }) : null;
    throw e;
  }
}
/** Sends (or re-sends) the email-confirmation link. */
export async function sendEmailConfirm(email) {
  await getPB().collection("users").requestVerification(email);
}
