"use client";
import { useState } from "react";
import Link from "next/link";
import ListingCard from "./ListingCard";
import ListingRow from "./ListingRow";
import { fetchListings, errorMessage } from "@/lib/pb";

/**
 * The results list: the first page comes from the server, "Load more" adds the next pages
 * to the same list. Numbered page links below stay crawlable and shareable (?page=N).
 */
export default function LoadMore({ params, initial = [], startPage = 1, totalPages = 1, view = "grid", query = "" }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(startPage);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function more() {
    setBusy(true);
    setErr("");
    try {
      const res = await fetchListings(params, page + 1);
      setItems((x) => [...x, ...res.items.filter((n) => !x.some((o) => o.id === n.id) && !initial.some((o) => o.id === n.id))]);
      setPage(page + 1);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  const all = [...initial, ...items];
  return (
    <>
      {view === "list"
        ? <ul className="lrows">{all.map((l) => <ListingRow key={l.id} l={l} />)}</ul>
        : <div className="grid">{all.map((l) => <ListingCard key={l.id} l={l} />)}</div>}
      {page < totalPages ? (
        <div className="load-more">
          <button type="button" className="btn" onClick={more} disabled={busy}>{busy ? "Loading…" : "Load more"}</button>
        </div>
      ) : null}
      {err ? <p className="form-error" role="alert">{err}</p> : null}
      {totalPages > 1 ? <Pager page={startPage} total={totalPages} href={(n) => "/?" + query + (n > 1 ? (query ? "&" : "") + "page=" + n : "")} /> : null}
    </>
  );
}

function Pager({ page, total, href }) {
  const nums = [...new Set([1, page - 1, page, page + 1, total])].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  return (
    <nav className="pager" aria-label="Pages">
      {page > 1 ? <Link href={href(page - 1)} rel="prev">‹ Previous</Link> : null}
      {nums.map((n, i) => (
        <span key={n}>
          {i && n - nums[i - 1] > 1 ? <span className="pager-gap" aria-hidden="true">…</span> : null}
          {n === page ? <span className="pager-on" aria-current="page">{n}</span> : <Link href={href(n)}>{n}</Link>}
        </span>
      ))}
      {page < total ? <Link href={href(page + 1)} rel="next">Next ›</Link> : null}
    </nav>
  );
}
