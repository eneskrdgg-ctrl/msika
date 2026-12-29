"use client";
// Lets a member say what kind of seller they are. Private sellers mark one-off items sold;
// shops post stock that stays up and goes out of stock and back.
import { useState } from "react";
import { getPB } from "@/lib/pb";
import { toast } from "@/lib/client";

export async function switchAccountType(shop) {
  const pb = getPB();
  const r = await fetch("/server/shop", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + pb.authStore.token }, body: JSON.stringify({ shop }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Couldn't change your account type. Try again.");
  await pb.collection("users").authRefresh().catch(() => {});
  return j.is_shop;
}

export default function AccountType({ user }) {
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState(false);
  const shop = !!user.is_shop;
  async function go() {
    setBusy(true);
    try { const s = await switchAccountType(!shop); toast(s ? "You're now a shop account" : "You're now a private seller"); setAsk(false); }
    catch (e) { toast(e.message); }
    finally { setBusy(false); }
  }
  return (
    <section className="card stack acct-type" aria-labelledby="at-h">
      <h2 id="at-h" style={{ fontSize: "var(--text-h3)" }}>Account type: {shop ? "Shop" : "Private seller"}</h2>
      <ul className="small acct-type-list">
        <li className={shop ? "" : "on"}><strong>Private seller</strong>: you sell your own things, often second-hand. Each listing is one item, you mark it sold, and it stays up for 60 days.</li>
        <li className={shop ? "on" : ""}><strong>Shop</strong>: you sell stock from a business. Listings get a Shop badge, don&apos;t expire, and you mark them out of stock and back in stock instead of sold.</li>
      </ul>
      {ask ? (
        <div className="row">
          <span className="small">{shop ? "Your listings will become one-off items with the 60-day limit." : "All your listings will become shop stock."}</span>
          <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={go}>{busy ? "Switching…" : "Yes, switch"}</button>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => setAsk(false)}>Cancel</button>
        </div>
      ) : (
        <button type="button" className="btn" onClick={() => setAsk(true)}>{shop ? "Switch to a private seller account" : "I'm a shop: switch to a shop account"}</button>
      )}
    </section>
  );
}

/** Shown on the sell form when someone who isn't a shop keeps posting brand-new items. */
export function ShopHint() {
  const [busy, setBusy] = useState(false);
  const [gone, setGone] = useState(false);
  if (gone) return null;
  return (
    <div className="notice stack" role="note">
      <p><strong>Selling brand-new stock?</strong> Switch to a shop account: your items get a Shop badge, don&apos;t expire, and you mark them out of stock instead of sold.</p>
      <div className="row">
        <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={async () => {
          setBusy(true);
          try { await switchAccountType(true); toast("You're now a shop account"); setGone(true); } catch (e) { toast(e.message); setBusy(false); }
        }}>{busy ? "Switching…" : "Switch to a shop account"}</button>
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => setGone(true)}>No, I sell my own things</button>
      </div>
    </div>
  );
}
