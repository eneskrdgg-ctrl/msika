"use client";
import { useEffect, useState } from "react";
import { getPB } from "./pb";
import { pbDate } from "./labels";
import { useAuth } from "./client";

/** Open (or create) the buyer's conversation about a listing. Returns the conversation id. */
export async function openConversation(listing, userId) {
  const pb = getPB();
  try {
    const found = await pb.collection("conversations").getFirstListItem(pb.filter("listing = {:l} && buyer = {:b}", { l: listing.id, b: userId }), { fields: "id" });
    return found.id;
  } catch (e) {
    if (!e || e.status !== 404) throw e;
  }
  const rec = await pb.collection("conversations").create({ listing: listing.id, buyer: userId, seller: listing.seller, buyer_read_at: pbDate() });
  return rec.id;
}

export function isUnread(c, me) {
  if (!c || !c.last_at || c.last_sender === me) return false;
  const read = c.buyer === me ? c.buyer_read_at : c.seller_read_at;
  return !read || String(c.last_at) > String(read);
}

export function otherParty(c, me) {
  const ex = c.expand || {};
  return c.buyer === me ? ex.seller : ex.buyer;
}

/* Unread count shared by the header and the tab bar. */
let unread = 0;
let started = null;
const listeners = new Set();
function emit() { listeners.forEach((f) => f(unread)); }

async function refresh(me) {
  const pb = getPB();
  try {
    const [a, b] = await Promise.all([
      pb.collection("conversations").getList(1, 1, { filter: pb.filter("buyer = {:me} && last_sender != {:me} && last_at > buyer_read_at", { me }), fields: "id" }),
      pb.collection("conversations").getList(1, 1, { filter: pb.filter("seller = {:me} && last_sender != {:me} && last_at > seller_read_at", { me }), fields: "id" }),
    ]);
    unread = a.totalItems + b.totalItems;
  } catch {
    /* keep the old count */
  }
  emit();
}

function start(me) {
  if (started === me) return;
  started = me;
  refresh(me);
  const pb = getPB();
  pb.collection("conversations").subscribe("*", () => refresh(me)).catch(() => {});
  setInterval(() => { if (document.visibilityState === "visible") refresh(me); }, 90000);
}

export function useUnread() {
  const { user } = useAuth();
  const [n, setN] = useState(unread);
  useEffect(() => {
    if (!user) { setN(0); return; }
    listeners.add(setN);
    start(user.id);
    setN(unread);
    return () => listeners.delete(setN);
  }, [user]);
  return user ? n : 0;
}

export function refreshUnread(me) { if (me) refresh(me); }
