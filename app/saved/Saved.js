"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/client";
import { getPB, errorMessage } from "@/lib/pb";
import ListingCard from "@/components/ListingCard";
import SavedSearches from "@/components/SavedSearches";

export default function Saved() {
  const { user, ready } = useAuth();
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!user) return;
    const pb = getPB();
    pb.collection("favourites").getFullList({ filter: pb.filter("user = {:u}", { u: user.id }), sort: "-created", expand: "listing" })
      .then(setRows)
      .catch((e) => setErr(errorMessage(e)));
  }, [user]);

  if (!ready) return null;
  if (!user) {
    return (
      <div className="empty" style={{ marginTop: "var(--space-4)" }}>
        <h1 style={{ fontSize: "var(--text-h2)" }}>Saved items</h1>
        <p>Sign in to keep a list of items you like.</p>
        <Link className="btn btn-primary" href="/signin?next=/saved">Sign in or join</Link>
      </div>
    );
  }
  const live = (rows || []).filter((r) => r.expand && r.expand.listing);
  const gone = (rows || []).filter((r) => !(r.expand && r.expand.listing));
  return (
    <div className="stack" style={{ paddingTop: "var(--space-3)" }}>
      <h1 style={{ fontSize: "var(--text-h2)" }}>Saved items</h1>
      {err ? <p className="form-error" role="alert">{err}</p> : null}
      {rows === null && !err ? <div className="grid">{[0, 1, 2, 3].map((i) => <div key={i} className="skel" />)}</div> : null}
      {rows && live.length === 0 ? (
        <div className="empty">
          <h2>No saved items yet.</h2>
          <p>Tap the heart on any listing to keep it here.</p>
          <Link className="btn btn-primary" href="/">Browse listings</Link>
        </div>
      ) : null}
      {live.length ? <div className="grid">{live.map((r) => <ListingCard key={r.id} l={r.expand.listing} />)}</div> : null}
      {gone.length ? (
        <p className="small muted">
          {gone.length} saved {gone.length === 1 ? "item is" : "items are"} no longer available.{" "}
          <button type="button" className="btn btn-sm btn-ghost" onClick={async () => {
            for (const g of gone) { try { await getPB().collection("favourites").delete(g.id); } catch {} }
            setRows((x) => x.filter((r) => r.expand && r.expand.listing));
          }}>Remove</button>
        </p>
      ) : null}
      <section className="section">
        <h2 style={{ fontSize: "var(--text-h3)" }}>Saved searches</h2>
        <SavedSearches userId={user.id} />
      </section>
    </div>
  );
}
