"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth, toast, usePhone } from "@/lib/client";
import { getPB, photoURL, errorMessage } from "@/lib/pb";
import { priceText, TOWN_LABEL, memberSince, ago, daysLeft } from "@/lib/labels";
import { RenewButton } from "@/components/ListingActions";
import { canGoLive } from "@/components/AccountType";
import { Avatar } from "@/components/Chrome";

export default function Account() {
  const { user, ready } = useAuth();
  const myPhone = usePhone(user && user.id);
  const [items, setItems] = useState(null);
  const [views, setViews] = useState({});
  const [tab, setTab] = useState("active");
  const [err, setErr] = useState("");
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    if (!user) return;
    const pb = getPB();
    pb.collection("listings").getFullList({ filter: pb.filter("seller = {:s}", { s: user.id }), sort: "-refreshed_at" })
      .then(async (rows) => {
        setItems(rows);
        if (rows.length) {
          const pairs = await Promise.all(rows.slice(0, 60).map((r) => pb.collection("listing_view_counts").getOne(r.id).then((c) => [r.id, c.views]).catch(() => [r.id, 0])));
          setViews(Object.fromEntries(pairs));
        }
      })
      .catch((e) => setErr(errorMessage(e)));
  }, [user]);

  if (!ready) return null;
  if (!user) {
    return (
      <div className="narrow card stack" style={{ textAlign: "center", alignItems: "center" }}>
        <h1 style={{ fontSize: "var(--text-h2)" }}>Sign in to see your listings.</h1>
        <Link className="btn btn-primary" href="/signin?next=/account">Sign in or join</Link>
      </div>
    );
  }

  // A private seller's item is sold once; a shop's stock goes out of stock and comes back.
  const isOff = (x) => x.status === "sold" || x.status === "out_of_stock";
  const active = (items || []).filter((x) => !isOff(x) && daysLeft(x) > 0);
  const expired = (items || []).filter((x) => !isOff(x) && daysLeft(x) <= 0);
  const sold = (items || []).filter(isOff);
  const shop = !!(user && user.is_shop);
  const list = tab === "active" ? active : tab === "expired" ? expired : sold;

  async function setStatus(r, status) {
    if (status === "active" && !r.stock && daysLeft(r) > 0 && !(await canGoLive(user))) return;
    try {
      const u = await getPB().collection("listings").update(r.id, { status });
      setItems((xs) => xs.map((x) => (x.id === r.id ? u : x)));
      toast(status === "sold" ? "Marked as sold" : status === "out_of_stock" ? "Marked out of stock" : r.stock ? "Back in stock" : "Marked as available");
    } catch (e) { toast(errorMessage(e)); }
  }
  async function del(r) {
    try {
      await getPB().collection("listings").delete(r.id);
      setItems((xs) => xs.filter((x) => x.id !== r.id));
      toast("Listing deleted");
    } catch (e) { toast(errorMessage(e)); }
    setConfirm(null);
  }

  return (
    <>
      <div className="profile-head">
        <Avatar user={user} size="lg" />
        <div className="who">
          <h1 style={{ fontSize: "var(--text-h2)" }}>{user.name || "My account"}</h1>
          <p className="small muted">{user.is_shop ? <><span className="shop-badge">Shop</span> </> : null}{user.town ? TOWN_LABEL[user.town] + " · " : ""}Member since {memberSince(user.created)} · <Link href="/account/profile#at-h">{user.is_shop ? "Shop account" : "Private seller"}</Link></p>
        </div>
        <div className="row">
          <Link className="btn" href="/account/profile">Edit profile</Link>
          <Link className="btn btn-primary" href="/sell">Sell something</Link>
        </div>
      </div>
      {myPhone === "" ? <p className="notice">Add your phone number in <Link href="/account/profile">your profile</Link> so buyers can call you too.</p> : null}
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "active"} onClick={() => setTab("active")}>Active ({active.length})</button>
        {expired.length ? <button type="button" role="tab" aria-selected={tab === "expired"} onClick={() => setTab("expired")}>Expired ({expired.length})</button> : null}
        <button type="button" role="tab" aria-selected={tab === "sold"} onClick={() => setTab("sold")}>{shop ? "Out of stock" : "Sold"} ({sold.length})</button>
      </div>
      {err ? <p className="form-error" role="alert">{err}</p> : null}
      {items === null && !err ? <div className="mine">{[0, 1, 2].map((i) => <div key={i} className="skel" style={{ aspectRatio: "auto", height: 88 }} />)}</div> : null}
      {items && list.length === 0 ? (
        tab === "active" ? (
          <div className="empty">
            <h2>You haven't posted anything yet.</h2>
            <p>Turn the things you don't use into Kwacha.</p>
            <Link className="btn btn-primary" href="/sell">Sell something</Link>
          </div>
        ) : <div className="empty"><p>{tab === "sold" ? (shop ? "Nothing is out of stock." : "Nothing marked as sold yet.") : "Nothing here."}</p></div>
      ) : null}
      <div className="mine">
        {list.map((r) => (
          <div className="mine-row" key={r.id}>
            {r.photos && r.photos[0] ? <img src={photoURL(r, r.photos[0], "400x400")} alt="" /> : <div className="noimg" aria-hidden="true">{r.title[0]}</div>}
            <div className="info">
              <Link href={`/listing/${r.id}`}>{r.title}</Link>
              <span className="price" style={{ fontSize: "var(--text-body)" }}>{priceText(r)}</span>
              <span className="small muted">{ago(r.created)} · {(views[r.id] || 0).toLocaleString("en-US")} views{r.hidden ? " · Hidden by Msika" : ""}{r.pending ? " · Waiting for approval" : ""}{r.featured ? " · Featured" : ""}{r.stock ? (r.status === "out_of_stock" ? " · Out of stock" : " · In stock") : r.status !== "sold" ? (daysLeft(r) > 0 ? ` · ${daysLeft(r)} days left` : " · Expired") : ""}</span>
            </div>
            <div className="acts">
              <Link className="btn btn-sm" href={`/sell/${r.id}/edit`}>Edit</Link>
              {!isOff(r) ? <RenewButton small listing={r} onDone={() => setItems((xs) => xs.map((x) => (x.id === r.id ? { ...x, refreshed_at: new Date(Date.now() - 2000).toISOString().replace("T", " ") } : x)))} /> : null}
              {isOff(r)
                ? <button type="button" className="btn btn-sm" onClick={() => setStatus(r, "active")}>{r.stock ? "Back in stock" : "Mark available"}</button>
                : <button type="button" className="btn btn-sm" onClick={() => setStatus(r, r.stock ? "out_of_stock" : "sold")}>{r.stock ? "Out of stock" : "Mark sold"}</button>}
              {confirm === r.id ? (
                <>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => del(r)}>Delete</button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => setConfirm(null)}>Keep it</button>
                </>
              ) : <button type="button" className="btn btn-sm btn-danger" onClick={() => setConfirm(r.id)}>Delete</button>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
