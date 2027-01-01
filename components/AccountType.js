"use client";
// Private sellers vs shops.
// Private sellers: one-off items, marked sold, 60 days, at most PRIVATE_LIMIT live listings.
// Shops: stock that goes out of stock and back, no limit. A member opens a shop by filling in
// the shop form (shop name, town, address) with a WhatsApp-verified phone — no manual approval.
import Link from "next/link";
import { useState } from "react";
import { getPB } from "@/lib/pb";
import { toast } from "@/lib/client";
import { PRIVATE_LIMIT, cutoffDate } from "@/lib/labels";
import AddressFields from "./AddressFields";

async function post(body) {
  const pb = getPB();
  const r = await fetch("/server/shop", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + pb.authStore.token }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Couldn't change your account type. Try again.");
  await pb.collection("users").authRefresh().catch(() => {});
  return j.is_shop;
}

/** How many of this member's listings are live right now (what the limit counts). */
export async function liveCount(userId) {
  const pb = getPB();
  const r = await pb.collection("listings").getList(1, 1, {
    filter: pb.filter("seller = {:s} && status = \"active\" && hidden = false && refreshed_at >= {:cut}", { s: userId, cut: cutoffDate() }),
    fields: "id",
    requestKey: null, // never let the SDK cancel this as a duplicate request
  });
  return r.totalItems;
}

/** True when a private seller can put one more listing live; otherwise says why. */
export async function canGoLive(user) {
  if (!user || user.is_shop) return true;
  const n = await liveCount(user.id).catch(() => 0);
  if (n < PRIVATE_LIMIT) return true;
  toast(`You have ${PRIVATE_LIMIT} live listings, the most for a private seller. Mark one sold, or open a free shop account.`);
  return false;
}

export function ShopForm({ user, onDone, onCancel }) {
  const [name, setName] = useState(user.name || "");
  const [town, setTown] = useState(user.town || "");
  const [area, setArea] = useState(user.area || "");
  const [address, setAddress] = useState(user.shop_address || "");
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  if (!user.phone_verified) {
    return (
      <div className="notice stack" role="note">
        <p><strong>First, verify your phone with WhatsApp.</strong> Shops need a verified number so buyers know they can reach you.</p>
        <Link className="btn btn-sm btn-primary" href="/account/profile#phone">Verify my phone</Link>
      </div>
    );
  }
  async function submit() {
    const er = {};
    if (name.trim().length < 2) er.name = "Enter your shop's name.";
    if (!town) er.town = "Choose the town your shop is in.";
    if (!area.trim()) er.area = "Choose or type the area.";
    if (address.trim().length < 5) er.address = "Enter the street, building or landmark.";
    if (!sure) er.sure = "Please confirm.";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await post({ shop: true, name: name.trim(), town, area: area.trim(), address: address.trim() });
      toast("Your shop account is open");
      onDone && onDone();
    } catch (err) { toast(err.message); }
    finally { setBusy(false); }
  }
  return (
    <div className="stack shop-form" id="shop-form">
      <div className="field">
        <label htmlFor="sf-name">Shop name</label>
        <input id="sf-name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Mwape Electronics" aria-invalid={!!errors.name} />
        {errors.name ? <span className="err">{errors.name}</span> : null}
      </div>
      <AddressFields prefix="sf" town={town} setTown={setTown} area={area} setArea={setArea} errors={errors} />
      <div className="field">
        <label htmlFor="sf-addr">Shop address</label>
        <input id="sf-addr" maxLength={160} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, building or landmark, e.g. Shop 12, Cairo Road" aria-invalid={!!errors.address} />
        {errors.address ? <span className="err">{errors.address}</span> : null}
      </div>
      <label className="check">
        <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} />
        <span>I sell from a business and keep stock of the items I list.</span>
      </label>
      {errors.sure ? <span className="small" style={{ color: "var(--color-error)" }}>{errors.sure}</span> : null}
      <p className="small muted">Your shop name shows on your listings with a Shop badge. We may remove the shop badge from accounts that aren&apos;t real businesses.</p>
      <div className="row">
        <button type="button" className="btn btn-primary" disabled={busy} onClick={submit}>{busy ? "Opening…" : "Open my shop account"}</button>
        {onCancel ? <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button> : null}
      </div>
    </div>
  );
}

export default function AccountType({ user }) {
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(typeof window !== "undefined" && window.location.hash === "#shop-form");
  const [ask, setAsk] = useState(false);
  const shop = !!user.is_shop;
  async function toPrivate() {
    setBusy(true);
    try { await post({ shop: false }); toast("You're now a private seller"); setAsk(false); }
    catch (e) { toast(e.message); }
    finally { setBusy(false); }
  }
  return (
    <section className="card stack acct-type" aria-labelledby="at-h">
      <h2 id="at-h" style={{ fontSize: "var(--text-h3)" }}>Account type: {shop ? "Shop" : "Private seller"}</h2>
      <ul className="small acct-type-list">
        <li className={shop ? "" : "on"}><strong>Private seller</strong>: you sell your own things, often second-hand. Each listing is one item, you mark it sold, and it stays up for 60 days. Up to {PRIVATE_LIMIT} live listings.</li>
        <li className={shop ? "on" : ""}><strong>Shop</strong>: you sell stock from a business. No listing limit, listings get a Shop badge, don&apos;t expire, and you mark them out of stock and back in stock. Free, needs a WhatsApp-verified phone and your shop&apos;s address.</li>
      </ul>
      {shop ? (
        <>
          {user.shop_address ? <p className="small"><strong>Shop address:</strong> {user.shop_address}</p> : null}
          {ask ? (
            <div className="row">
              <span className="small">Your listings will become one-off items with the 60-day limit.</span>
              <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={toPrivate}>{busy ? "Switching…" : "Yes, switch"}</button>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => setAsk(false)}>Cancel</button>
            </div>
          ) : (
            <button type="button" className="btn" onClick={() => setAsk(true)}>Switch to private seller</button>
          )}
        </>
      ) : open ? (
        <ShopForm user={user} onDone={() => setOpen(false)} onCancel={() => setOpen(false)} />
      ) : (
        <button type="button" className="btn" onClick={() => setOpen(true)}>Open a shop account</button>
      )}
    </section>
  );
}

/** Sell form: a private seller who keeps posting brand-new items gets pointed to the shop form. */
export function ShopHint() {
  const [gone, setGone] = useState(false);
  if (gone) return null;
  return (
    <div className="notice stack" role="note">
      <p><strong>Selling brand-new stock?</strong> Open a free shop account: no listing limit, a Shop badge, and listings that don&apos;t expire.</p>
      <div className="row">
        <Link className="btn btn-sm btn-primary" href="/account/profile#shop-form">Open a shop account</Link>
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => setGone(true)}>No, I sell my own things</button>
      </div>
    </div>
  );
}

/** Sell form, when a private seller already has PRIVATE_LIMIT live listings. */
export function ShopLimit({ user }) {
  const [form, setForm] = useState(false);
  return (
    <div className="narrow card stack" id="limit">
      <h1 style={{ fontSize: "var(--text-h2)" }}>You have {PRIVATE_LIMIT} live listings</h1>
      <p>That&apos;s the most a private seller can have at once. To post this item, mark one of your listings as sold first, or open a free shop account if you sell from a business.</p>
      {form ? <ShopForm user={user} onDone={() => window.location.reload()} onCancel={() => setForm(false)} /> : (
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={() => setForm(true)}>Open a shop account</button>
          <Link className="btn" href="/account">My listings</Link>
        </div>
      )}
    </div>
  );
}
