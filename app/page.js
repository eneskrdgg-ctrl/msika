import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import LoadMore from "@/components/LoadMore";
import Filters from "@/components/Filters";
import { MarketStall } from "@/components/Icons";
import { fetchListings } from "@/lib/pb";
import { CATEGORIES, CATEGORY_LABEL, TOWN_LABEL } from "@/lib/labels";

export const dynamic = "force-dynamic";

function clean(sp) {
  const s = (k) => (typeof sp[k] === "string" ? sp[k] : "");
  const p = {};
  if (s("q").trim()) p.q = s("q").trim().slice(0, 80);
  if (CATEGORY_LABEL[s("category")]) p.category = s("category");
  if (TOWN_LABEL[s("town")]) p.town = s("town");
  if (["new", "low", "high"].includes(s("sort"))) p.sort = s("sort");
  if (/^\d{1,9}$/.test(s("min"))) p.min = s("min");
  if (/^\d{1,9}$/.test(s("max"))) p.max = s("max");
  if (s("free") === "1") p.free = "1";
  return p;
}

export async function generateMetadata({ searchParams }) {
  const p = clean(await searchParams);
  const bits = [p.q ? `“${p.q}”` : null, p.category ? CATEGORY_LABEL[p.category] : null].filter(Boolean).join(" · ");
  const where = p.town ? TOWN_LABEL[p.town] : "Zambia";
  if (!bits && !p.town) return {};
  return { title: `${bits || "Second-hand"} for sale in ${where}`, description: `Browse ${bits || "second-hand items"} for sale in ${where} on Msika. Prices in Kwacha, chat to sellers on WhatsApp.` };
}

function chipHref(p, cat) {
  const n = new URLSearchParams();
  for (const [k, v] of Object.entries(p)) if (k !== "category" && v) n.set(k, v);
  if (cat) n.set("category", cat);
  const qs = n.toString();
  return "/" + (qs ? "?" + qs : "");
}

export default async function Home({ searchParams }) {
  const p = clean(await searchParams);
  let res = null;
  let failed = false;
  try {
    res = await fetchListings(p, 1);
  } catch {
    failed = true;
  }
  const filtered = Object.keys(p).some((k) => k !== "sort");
  const where = p.town ? TOWN_LABEL[p.town] : null;
  const total = res ? res.totalItems : 0;

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <div className="eyebrow">Mwaiseni · Welcome</div>
          <h1>Buy and sell near you. <em>In Kwacha. On WhatsApp.</em></h1>
        </div>
        {!filtered && res ? <p className="muted" style={{ fontVariantNumeric: "tabular-nums" }}><strong style={{ color: "var(--color-text)" }}>{total.toLocaleString("en-US")}</strong> {total === 1 ? "item" : "items"} for sale across Zambia</p> : null}
      </section>

      <nav className="chips" aria-label="Categories">
        <Link className="chip" href={chipHref(p, "")} aria-current={!p.category ? "true" : undefined}>All</Link>
        {CATEGORIES.map(([v, l]) => (
          <Link key={v} className="chip" href={chipHref(p, v)} aria-current={p.category === v ? "true" : undefined}>{l}</Link>
        ))}
      </nav>

      <Filters key={JSON.stringify(p)} params={p} />

      <div className="results-head">
        <h2 style={{ fontSize: "var(--text-h3)" }}>
          {p.q ? <>Results for “{p.q}”</> : p.category ? CATEGORY_LABEL[p.category] : "Latest in Zambia"}
          {where ? <> in {where}</> : null}
        </h2>
        {res && filtered ? <span className="muted small">{total.toLocaleString("en-US")} {total === 1 ? "item" : "items"}</span> : null}
      </div>

      {failed ? (
        <div className="empty" role="alert">
          <h2>The market is waking up</h2>
          <p>We couldn't load listings just now. Refresh the page in a few seconds.</p>
          <Link className="btn" href={chipHref(p, p.category || "")}>Try again</Link>
        </div>
      ) : res.items.length === 0 ? (
        filtered ? (
          <div className="empty">
            <h2>Nothing here yet.</h2>
            <p>Try another town or category — or be the first to post one.</p>
            <Link className="btn btn-primary" href="/sell">Post a listing</Link>
          </div>
        ) : (
          <div className="empty">
            <MarketStall />
            <h2>Msika is just opening its doors.</h2>
            <p>Be one of the first sellers in your town. Posting is free and takes a minute.</p>
            <Link className="btn btn-primary" href="/sell">Sell something</Link>
          </div>
        )
      ) : (
        <>
          <div className="grid">
            {res.items.slice(0, 8).map((l) => <ListingCard key={l.id} l={l} />)}
          </div>
          {res.items.length > 8 ? (
            <>
              <SellBanner />
              <div className="grid">{res.items.slice(8).map((l) => <ListingCard key={l.id} l={l} />)}</div>
            </>
          ) : null}
          <LoadMore params={p} startPage={1} totalPages={res.totalPages} />
          {res.items.length <= 8 ? <SellBanner /> : null}
        </>
      )}
    </div>
  );
}

function SellBanner() {
  return (
    <aside className="sell-banner">
      <div className="stack" style={{ gap: "var(--space-1)" }}>
        <h2>Got something you don't use? Sell it on Msika.</h2>
        <p>It's free. Post in under a minute.</p>
      </div>
      <Link className="btn" href="/sell">Start selling</Link>
    </aside>
  );
}
