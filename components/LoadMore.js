"use client";
import { useState } from "react";
import ListingCard from "./ListingCard";
import ListingRow from "./ListingRow";
import { fetchListings, errorMessage } from "@/lib/pb";

export default function LoadMore({ params, startPage, totalPages, view = "grid" }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(startPage);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function more() {
    setBusy(true);
    setErr("");
    try {
      const res = await fetchListings(params, page + 1);
      setItems((x) => [...x, ...res.items.filter((n) => !x.some((o) => o.id === n.id))]);
      setPage(page + 1);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {items.length ? (view === "list"
        ? <ul className="lrows" style={{ marginTop: "var(--space-1)" }}>{items.map((l) => <ListingRow key={l.id} l={l} />)}</ul>
        : <div className="grid" style={{ marginTop: "var(--space-2)" }}>{items.map((l) => <ListingCard key={l.id} l={l} />)}</div>) : null}
      {page < totalPages ? (
        <div className="load-more">
          <button type="button" className="btn" onClick={more} disabled={busy}>{busy ? "Loading…" : "Load more"}</button>
        </div>
      ) : null}
      {err ? <p className="form-error" role="alert">{err}</p> : null}
    </>
  );
}
