import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import LoadMore from "@/components/LoadMore";
import Filters from "@/components/Filters";
import CategoryTree from "@/components/CategoryTree";
import { MobileCategoryList, MobileQuickLinks, DesktopCategoryTiles } from "@/components/MobileCategories";
import ResultsToolbar from "@/components/ResultsToolbar";
import ResultsMap from "@/components/ResultsMap";
import RecentlyViewed from "@/components/RecentlyViewed";
import HomeFeeds, { RememberSearch } from "@/components/HomeFeeds";
import { MSection, MRows, MShowcase, MQuickLinks } from "@/components/HomeSections";
import { MarketStall } from "@/components/Icons";
import AppDownload from "@/components/AppDownload";
import { fetchListings, fetchFeatured, fetchPopular, fetchMixed, fetchSettings, fetchCategoryCounts, fetchQuickCounts, fetchShops } from "@/lib/pb";
import { CATEGORIES, CATEGORY_LABEL, TOWN_LABEL, SUBCAT_LABEL, priceText, listingPoint, SITE_URL } from "@/lib/labels";
import { landingUrl } from "@/lib/seo";
import { cleanParams, paramsToQuery } from "@/lib/params";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const p = cleanParams(sp);
  const keys = Object.keys(sp || {});
  if (!keys.length) return { alternates: { canonical: SITE_URL + "/" } };
  const bits = [p.q ? `“${p.q}”` : null, p.category ? CATEGORY_LABEL[p.category] : null].filter(Boolean).join(" · ");
  const where = p.town ? TOWN_LABEL[p.town] : "Zambia";
  const meta = { title: `${bits || "Items"} for sale in ${where}`, description: `Browse ${bits || "second-hand deals and shop items"} for sale in ${where} on Msika. Prices in Kwacha. Join free to contact sellers.` };
  // Only a town and/or category: the clean "for sale in <town>" page is the one Google should show.
  if (keys.every((k) => k === "category" || k === "town") && (p.category || p.town)) return { ...meta, alternates: { canonical: landingUrl(p.town || "", p.category || "") } };
  // Searches, filters, sorting and paging: let Google follow the links but not list these pages.
  return { ...meta, robots: { index: false, follow: true } };
}

const HOME_LD = [
  { "@context": "https://schema.org", "@type": "Organization", name: "Msika", url: SITE_URL, logo: SITE_URL + "/mail/logo.png", email: "info@getmsika.com", areaServed: "ZM", contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: "info@getmsika.com", areaServed: "ZM", availableLanguage: "English", hoursAvailable: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "00:00", closes: "23:59" } },
    sameAs: ["https://www.facebook.com/1462920000241341", "https://www.instagram.com/getmsika"] },
  { "@context": "https://schema.org", "@type": "WebSite", name: "Msika", alternateName: "Msika Zambia", url: SITE_URL, inLanguage: "en-ZM",
    potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: SITE_URL + "/?q={search_term_string}" }, "query-input": "required name=search_term_string" } },
];

function chipHref(p, cat) {
  const q = paramsToQuery({ ...p, category: cat || undefined, attrs: cat === p.category ? p.attrs : undefined });
  return "/" + (q ? "?" + q : "");
}

function resultsTitle(p) {
  const kind = p.stype === "shop" ? "Shop items" : p.stype === "private" ? "Second-hand from private sellers" : p.ask ? "“Ask for price” items" : "All listings";
  const what = p.q ? `“${p.q}”` : p.sub ? SUBCAT_LABEL[p.sub] : p.category ? CATEGORY_LABEL[p.category] : kind;
  const where = p.town ? ` in ${TOWN_LABEL[p.town]}` : p.near ? " near you" : "";
  return what + where;
}

export default async function Home({ searchParams }) {
  const sp = await searchParams;
  const p = cleanParams(sp);
  const views = ["list", "grid", "map"];
  const browsing = Object.keys(p).some((k) => k !== "sort") || views.includes(sp.view) || !!p.sort || !!sp.page;
  const view = views.includes(sp.view) ? sp.view : "list";
  const pageNo = Math.min(500, Math.max(1, parseInt(typeof sp.page === "string" ? sp.page : "1", 10) || 1));
  const pageQuery = [paramsToQuery(p), sp.view && views.includes(sp.view) ? "view=" + sp.view : ""].filter(Boolean).join("&");
  let failed = false;
  const [res, featured, popular, settings, counts, mixed, quick, shops, used] = await Promise.all([
    fetchListings(p, browsing ? pageNo : 1).catch(() => { failed = true; return null; }),
    browsing ? Promise.resolve([]) : fetchFeatured(8),
    browsing ? Promise.resolve([]) : fetchPopular(8),
    fetchSettings(),
    fetchCategoryCounts(CATEGORIES.map(([v]) => v), p).catch(() => ({})),
    browsing ? Promise.resolve([]) : fetchMixed(20),
    browsing ? Promise.resolve({}) : fetchQuickCounts(),
    browsing ? Promise.resolve([]) : fetchShops(),
    browsing ? Promise.resolve(null) : fetchListings({ stype: "private" }, 1).catch(() => null),
  ]);
  const showcase = mixed.length ? mixed : res ? res.items : [];
  const total = res ? res.totalItems : 0;
  const shopList = shops.filter((x) => x.active > 0);
  const usedItems = used ? used.items : [];
  const shopsBlock = shopList.length ? (
    <section className="shops-strip" aria-labelledby="shops-h">
      <div className="section-head"><h2 id="shops-h">Local shops</h2><Link href="/?stype=shop" className="small">All shop items →</Link></div>
      <ul className="shop-cards">
        {shopList.map((x) => (
          <li key={x.id}>
            <Link href={`/seller/${x.id}`} className="shop-card">
              <span className="shop-ini" aria-hidden="true">{(x.name || "?")[0].toUpperCase()}</span>
              <span className="shop-txt"><strong>{x.name}</strong><span className="small muted">{x.active} {x.active === 1 ? "item" : "items"} · {TOWN_LABEL[x.town] || "Zambia"}{x.area ? ", " + x.area : ""}</span></span>
              <span className="shop-badge">Shop</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  ) : null;
  const pins = res ? res.items.map((l) => { const [lat, lng] = listingPoint(l); return { id: l.id, lat, lng, title: l.title, price: priceText(l) }; }) : [];

  return (
    <div className="wrap">
      {!browsing ? HOME_LD.map((x, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(x) }} />) : null}
      {settings.announcement ? <p className="announce" role="status">{settings.announcement}</p> : null}

      {browsing ? (p.category ? <MobileQuickLinks params={p} /> : (
        <nav className="chips mobile-only" aria-label="Categories">
          <Link className="chip" href={chipHref(p, "")} aria-current={!p.category ? "true" : undefined}>All</Link>
          {CATEGORIES.map(([v, l]) => (
            <Link key={v} className="chip" href={chipHref(p, v)} aria-current={p.category === v ? "true" : undefined}>{l}</Link>
          ))}
        </nav>
      )) : null}

      <div className="browse">
        <aside className="side" id="browse-side" aria-label="Categories and filters">
          <div className="side-head">
            <strong>Categories and filters</strong>
            <button type="button" className="close side-close" aria-label="Close filters" data-close-side="1">×</button>
          </div>
          {browsing ? (
            <>
              <h2 className="side-h">Filters</h2>
              <Filters key={paramsToQuery(p)} params={p} view={view} />
            </>
          ) : null}
          <CategoryTree counts={counts} current={p} />
        </aside>

        <div className="main-col">
          {failed ? (
            <div className="empty" role="alert">
              <h2>The market is waking up</h2>
              <p>We couldn't load listings just now. Refresh the page in a few seconds.</p>
              <Link className="btn" href={"/" + (paramsToQuery(p) ? "?" + paramsToQuery(p) : "")}>Try again</Link>
            </div>
          ) : browsing ? (
            <>
              <RememberSearch query={paramsToQuery(p)} />
              <ResultsToolbar params={p} view={view} total={total} title={resultsTitle(p)} />
              {res.items.length === 0 ? (
                <div className="empty">
                  <h2>Nothing here yet.</h2>
                  <p>Try another town or category — or save this search and we'll show you when something new comes in.</p>
                  <Link className="btn btn-primary" href="/sell">Post a listing</Link>
                </div>
              ) : view === "map" ? (
                <>
                  <ResultsMap pins={pins} />
                  <p className="small muted" style={{ marginTop: "var(--space-1)" }}>Showing the {res.items.length} newest results. Pins show the seller's area, not an exact address.</p>
                </>
              ) : view === "grid" ? (
                <>
                  <LoadMore key={pageQuery + pageNo} params={p} initial={res.items} startPage={pageNo} totalPages={res.totalPages} view="grid" query={pageQuery} />
                </>
              ) : (
                <>
                  <div className="lrow-head" aria-hidden="true"><span /><span>Listing</span><span>Price</span><span>Location</span><span>Date</span></div>
                  <LoadMore key={pageQuery + pageNo} params={p} initial={res.items} startPage={pageNo} totalPages={res.totalPages} view="list" query={pageQuery} />
                </>
              )}
            </>
          ) : (
            <>
<section className="welcome">
                <div>
                  <div className="eyebrow">Mwaiseni · Welcome</div>
                  <h1>Buy and sell in Zambia. <em>Second-hand deals and local shops.</em></h1>
                  <p className="muted">{total.toLocaleString("en-US")} {total === 1 ? "listing" : "listings"} across Zambia, priced in Kwacha. Posting is free.</p>
                </div>
                <Link className="btn btn-primary" href="/sell">Post a free listing</Link>
              </section>

              <div className="m-app-dl"><AppDownload /></div>
              <MobileCategoryList counts={counts} />

              {/* Phone: sahibinden-style sections under the categories. */}
              <div className="m-home">
                <MQuickLinks counts={quick} />
                {res.items.length ? (() => {
                  const seen = new Set(featured.map((l) => l.id));
                  const strip = [...featured, ...showcase.filter((l) => !seen.has(l.id))].slice(0, 12);
                  return (
                    <MSection title={featured.length ? "Homepage showcase" : "Showcase: latest listings"} more="/?view=grid">
                      <MShowcase items={strip} />
                    </MSection>
                  );
                })() : null}
                {shopsBlock}
                {usedItems.length ? (
                  <MSection title="Second-hand finds" more="/?stype=private"><MRows items={usedItems.slice(0, 5)} /></MSection>
                ) : null}
                <HomeFeeds />
                {popular.length >= 3 ? (
                  <MSection title="Popular right now"><MRows items={popular.slice(0, 4)} /></MSection>
                ) : null}
                {res.items.length ? (
                  <MSection title="Newest listings" more="/?view=list" moreLabel={`Show all ${total.toLocaleString("en-US")}`}>
                    <MRows items={res.items.slice(0, 5)} />
                  </MSection>
                ) : null}
              </div>



              <DesktopCategoryTiles counts={counts} />

              {shopsBlock ? <div className="desktop-only">{shopsBlock}</div> : null}

              {usedItems.length ? (
                <section className="showcase desktop-only">
                  <div className="section-head"><h2>Second-hand finds</h2><Link href="/?stype=private" className="small">See all →</Link></div>
                  <div className="grid">{usedItems.slice(0, 10).map((l) => <ListingCard key={l.id} l={l} />)}</div>
                </section>
              ) : null}

              {featured.length ? (
                <section className="showcase desktop-only">
                  <div className="section-head"><h2>Featured</h2></div>
                  <div className="grid">{featured.map((l) => <ListingCard key={l.id} l={l} />)}</div>
                </section>
              ) : null}

              <section className={"showcase" + (res.items.length ? " desktop-only" : "")}>
                <div className="section-head">
                  <h2>Showcase: latest listings</h2>
                  {res.items.length ? <Link href="/?view=list" className="small">See all {total.toLocaleString("en-US")} →</Link> : null}
                </div>
                {res.items.length === 0 ? (
                  <div className="empty">
                    <MarketStall />
                    <h2>Msika is just opening its doors.</h2>
                    <p>Be one of the first sellers in your town. Posting is free and takes a minute.</p>
                    <Link className="btn btn-primary" href="/sell">Sell something</Link>
                  </div>
                ) : (
                  <div className="grid">{showcase.slice(0, 20).map((l) => <ListingCard key={l.id} l={l} />)}</div>
                )}
              </section>

              <div className="desktop-only"><RecentlyViewed /></div>

              {popular.length >= 4 ? (
                <section className="showcase desktop-only">
                  <div className="section-head"><h2>Popular right now</h2></div>
                  <div className="grid">{popular.map((l) => <ListingCard key={l.id} l={l} />)}</div>
                </section>
              ) : null}

              <aside className="sell-banner">
                <div className="stack" style={{ gap: "var(--space-1)" }}>
                  <h2>Got something you don't use? Sell it on Msika.</h2>
                  <p>It's free. Post in under a minute.</p>
                </div>
                <Link className="btn" href="/sell">Start selling</Link>
              </aside>
            </>
          )}
        </div>
      </div>
      <div className="side-backdrop" data-close-side="1" aria-hidden="true" />
      <SideCloser />
    </div>
  );
}

function SideCloser() {
  // Closes the mobile filter sheet when its × or the backdrop is tapped (no client bundle needed).
  return <script dangerouslySetInnerHTML={{ __html: `document.addEventListener("click",function(e){var t=e.target;if(t&&t.closest&&t.closest("[data-close-side]"))document.documentElement.classList.remove("side-open")});` }} />;
}
