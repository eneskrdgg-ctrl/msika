"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth, toast } from "@/lib/client";
import { getPB, photoURL, errorMessage } from "@/lib/pb";
import { priceText, TOWN_LABEL, memberSince, ago } from "@/lib/labels";
import { Avatar } from "@/components/Chrome";

export default function Account() {
  const { user, ready } = useAuth();
  const [items, setItems] = useState(null);
  const [views, setViews] = useState({});
  const [tab, setTab] = useState("active");
  const [err, setErr] = useState("");
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    if (!user) return;
    const pb = getPB();
    pb.collection("listings").getFullList({ filter: pb.filter("seller = {:s}", { s: user.id }), sort: "-created" })
      .then(async (rows) => {
        setItems(rows);
        if (rows.length) {
          try {
            const ids = rows.map((r) => r.id).slice(0, 100);
            const counts = await pb.collection("listing_view_counts").getFullList({ filter: ids.map((_, i) => `id = {:i${i}}`).length ? pb.filter(ids.map((_, i) => `id = {:i${i}}`).join(" || "), Object.fromEntries(ids.map((v, i) => ["i" + i, v]))) : "" });
            setViews(Object.fromEntries(counts.map((c) => [c.id, c.views])));
          } catch {}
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

  const active = (items || []).filter((x) => x.status !== "sold");
  const sold = (items || []).filter((x) => x.status === "sold");
  const list = tab === "active" ? active : sold;

  async function setStatus(r, status) {
    try {
      const u = await getPB().collection("listings").update(r.id, { status });
      setItems((xs) => xs.map((x) => (x.id === r.id ? u : x)));
      toast(status === "sold" ? "Marked as sold" : "Marked as available");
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
          <p className="small muted">{user.town ? TOWN_LABEL[user.town] + " · " : ""}Member since {memberSince(user.created)}</p>
        </div>
        <div className="row">
          <Link className="btn" href="/account/profile">Edit profile</Link>
          <Link className="btn btn-primary" href="/sell">Sell something</Link>
        </div>
      </div>
      {!user.phone ? <p className="notice">Add your WhatsApp number in <Link href="/account/profile">your profile</Link> so buyers can reach you.</p> : null}
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "active"} onClick={() => setTab("active")}>Active ({active.length})</button>
        <button type="button" role="tab" aria-selected={tab === "sold"} onClick={() => setTab("sold")}>Sold ({sold.length})</button>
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
        ) : <div className="empty"><p>Nothing marked as sold yet.</p></div>
      ) : null}
      <div className="mine">
        {list.map((r) => (
          <div className="mine-row" key={r.id}>
            {r.photos && r.photos[0] ? <img src={photoURL(r, r.photos[0], "400x400")} alt="" /> : <div className="noimg" aria-hidden="true">{r.title[0]}</div>}
            <div className="info">
              <Link href={`/listing/${r.id}`}>{r.title}</Link>
              <span className="price" style={{ fontSize: "var(--text-body)" }}>{priceText(r)}</span>
              <span className="small muted">{ago(r.created)} · {(views[r.id] || 0).toLocaleString("en-US")} views{r.hidden ? " · Hidden by Msika" : ""}</span>
            </div>
            <div className="acts">
              <Link className="btn btn-sm" href={`/sell/${r.id}/edit`}>Edit</Link>
              {r.status === "sold"
                ? <button type="button" className="btn btn-sm" onClick={() => setStatus(r, "active")}>Mark available</button>
                : <button type="button" className="btn btn-sm" onClick={() => setStatus(r, "sold")}>Mark sold</button>}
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
