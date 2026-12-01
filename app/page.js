import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import LoadMore from "@/components/LoadMore";
import Filters from "@/components/Filters";
import ResultsMap from "@/components/ResultsMap";
import RecentlyViewed from "@/components/RecentlyViewed";
import { MarketStall } from "@/components/Icons";
import { fetchListings, fetchFeatured, fetchPopular, fetchSettings } from "@/lib/pb";
import { CATEGORIES, CATEGORY_LABEL, TOWN_LABEL, priceText, listingPoint } from "@/lib/labels";
import { cleanParams, paramsToQuery } from "@/lib/params";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }) {
  const p = cleanParams(await searchParams);
  const bits = [p.q ? `“${p.q}”` : null, p.category ? CATEGORY_LABEL[p.category] : null].filter(Boolean).join(" · ");
  const where = p.town ? TOWN_LABEL[p.town] : "Zambia";
  if (!bits && !p.town) return {};
  return { title: `${bits || "Second-hand"} for sale in ${where}`, description: `Browse ${bits || "second-hand items"} for sale in ${where} on Msika. Prices in Kwacha, chat to sellers on WhatsApp.` };
}

function chipHref(p, cat) {
  const q = paramsToQuery({ ...p, category: cat || undefined, attrs: cat === p.category ? p.attrs : undefined });
  return "/" + (q ? "?" + q : "");
}

export default async function Home({ searchParams }) {
  const sp = await searchParams;
  const p = cleanParams(sp);
  const view = sp.view === "map" ? "map" : "grid";
  let res = null;
  let failed = false;
  const filtered = Object.keys(p).some((k) => k !== "sort");
  const [r, featured, popular, settings] = await Promise.all([
    fetchListings(p, 1).catch(() => { failed = true; return null; }),
    filtered ? Promise.resolve([]) : fetchFeatured(8),
    filtered ? Promise.resolve([]) : fetchPopular(8),
    fetchSettings(),
  ]);
  res = r;
  const where = p.town ? TOWN_LABEL[p.town] : p.near ? "near you" : null;
  const total = res ? res.totalItems : 0;
  const qs = paramsToQuery(p);
  const pins = res ? res.items.map((l) => { const [lat, lng] = listingPoint(l); return { id: l.id, lat, lng, title: l.title, price: priceText(l) }; }) : [];

  return (
    <div className="wrap">
      {settings.announcement ? <p className="announce" role="status">{settings.announcement}</p> : null}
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

      <Filters key={qs} params={p} view={view} />

      {!filtered && featured.length ? (
        <section className="section" style={{ paddingTop: "var(--space-2)" }}>
          <h2 style={{ fontSize: "var(--text-h3)" }}>Featured</h2>
          <div className="grid">{featured.map((l) => <ListingCard key={l.id} l={l} />)}</div>
        </section>
      ) : null}

      {!filtered ? <RecentlyViewed /> : null}

      <div className="results-head">
        <h2 style={{ fontSize: "var(--text-h3)" }}>
          {p.q ? <>Results for “{p.q}”</> : p.category ? CATEGORY_LABEL[p.category] : "Latest in Zambia"}
          {where ? <> {p.near ? "" : "in "}{where}</> : null}
        </h2>
        <div className="row">
          {res && filtered ? <span className="muted small">{total.toLocaleString("en-US")} {total === 1 ? "item" : "items"}</span> : null}
          <div className="seg" role="group" aria-label="View">
            <Link href={"/" + (qs ? "?" + qs : "")} aria-current={view === "grid" ? "true" : undefined}>Grid</Link>
            <Link href={"/?" + (qs ? qs + "&" : "") + "view=map"} aria-current={view === "map" ? "true" : undefined}>Map</Link>
          </div>
        </div>
      </div>

      {failed ? (
        <div className="empty" role="alert">
          <h2>The market is waking up</h2>
          <p>We couldn't load listings just now. Refresh the page in a few seconds.</p>
          <Link className="btn" href={"/" + (qs ? "?" + qs : "")}>Try again</Link>
        </div>
      ) : res.items.length === 0 ? (
        filtered ? (
          <div className="empty">
            <h2>Nothing here yet.</h2>
            <p>Try another town or category — or save this search and we'll show you when something new comes in.</p>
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
      ) : view === "map" ? (
        <>
          <ResultsMap pins={pins} />
          <p className="small muted" style={{ marginTop: "var(--space-1)" }}>Showing the {res.items.length} newest results. Pins show the seller's area, not an exact address.</p>
        </>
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

      {!filtered && popular.length >= 4 ? (
        <section className="section">
          <h2 style={{ fontSize: "var(--text-h3)" }}>Popular right now</h2>
          <div className="grid">{popular.map((l) => <ListingCard key={l.id} l={l} />)}</div>
        </section>
      ) : null}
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
