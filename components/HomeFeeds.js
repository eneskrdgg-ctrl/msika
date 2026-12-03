"use client";
// Personal sections on the phone home page: near you, your last search, recently viewed.
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/client";
import { fetchListings, fetchListingsByIds } from "@/lib/pb";
import { cleanParams, paramsToQuery } from "@/lib/params";
import { TOWN_LABEL } from "@/lib/labels";
import { MSection, MRows } from "./HomeSections";

const read = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };

export default function HomeFeeds() {
  const { user, ready } = useAuth();
  const [near, setNear] = useState(null);
  const [last, setLast] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    if (!ready) return;
    const lastQ = read("msika:last-search", "");
    const lastP = lastQ ? cleanParams(Object.fromEntries(new URLSearchParams(lastQ))) : null;
    const town = (user && user.town) || (lastP && lastP.town) || read("msika:town", "");
    if (TOWN_LABEL[town]) fetchListings({ town }, 1).then((r) => setNear({ town, items: r.items.slice(0, 3), total: r.totalItems })).catch(() => {});
    if (lastP && Object.keys(lastP).length) fetchListings(lastP, 1).then((r) => r.items.length && setLast({ q: paramsToQuery(lastP), items: r.items.slice(0, 3), total: r.totalItems })).catch(() => {});
    let ids = [];
    try { ids = JSON.parse(read("msika:recent", "[]")); } catch {}
    if (Array.isArray(ids) && ids.length) fetchListingsByIds(ids.slice(0, 6)).then(setRecent);
  }, [ready, user && user.id]); // eslint-disable-line

  return (
    <>
      {near && near.items.length ? (
        <MSection title={`Near you in ${TOWN_LABEL[near.town]}`} more={`/?town=${near.town}`} moreLabel={`Show all ${near.total.toLocaleString("en-US")}`}>
          <MRows items={near.items} />
        </MSection>
      ) : null}
      {last ? (
        <MSection title="Matching your last search" more={"/?" + last.q} moreLabel={`Show all ${last.total.toLocaleString("en-US")}`}>
          <MRows items={last.items} />
        </MSection>
      ) : null}
      {recent.length ? (
        <MSection title="Recently viewed" action={<button type="button" className="m-sec-act" onClick={() => { try { localStorage.removeItem("msika:recent"); } catch {} setRecent([]); }}>Clear</button>}>
          <MRows items={recent.slice(0, 4)} />
        </MSection>
      ) : null}
    </>
  );
}

/** Remembers the latest search so the home page can show matching listings. */
export function RememberSearch({ query }) {
  useEffect(() => {
    try {
      const p = new URLSearchParams(query);
      if (p.get("q") || p.get("category")) localStorage.setItem("msika:last-search", query);
      if (p.get("town")) localStorage.setItem("msika:town", p.get("town"));
    } catch {}
  }, [query]);
  return null;
}
