import Link from "next/link";
import { notFound } from "next/navigation";
import ListingCard from "@/components/ListingCard";
import Gallery from "@/components/Gallery";
import ListingActions from "@/components/ListingActions";
import { Avatar } from "@/components/Chrome";
import { fetchListing, fetchViews, fetchRating, getPB, photoURL, withRetry, publicBase, LIST_FIELDS } from "@/lib/pb";
import { CATEGORY_LABEL, CONDITION_LABEL, TOWN_LABEL, priceText, noPrice, ago, memberSince, SITE_URL, attrsFor, daysLeft, listingPoint, youtubeId, SUBCAT_LABEL } from "@/lib/labels";
import ListingMap from "@/components/ListingMap";
import MemberDescription from "@/components/MemberDescription";
import { publicDescription } from "@/lib/server/details";
import { HIDDEN } from "@/lib/contactMask";
import DetailTabs from "@/components/DetailTabs";
import { Stars, TrustedBadge, PhoneBadge } from "@/components/Badges";
import { landingPath } from "@/lib/seo";

export const dynamic = "force-dynamic";

const ID = /^[a-z0-9]{15}$/;

export async function generateMetadata({ params }) {
  const { id } = await params;
  if (!ID.test(id)) return { title: "Listing not found" };
  const l = await fetchListing(id).catch(() => undefined);
  if (l === undefined) return { title: "Listing" };
  if (!l) return { title: "Listing not available", robots: { index: false } };
  const town = TOWN_LABEL[l.town] || "Zambia";
  const title = l.is_free ? `${l.title} — Free in ${town}` : noPrice(l) ? `${l.title} in ${town}` : `${l.title} — ${priceText(l)} in ${town}`;
  const pd = await publicDescription(l.id);
  const snippet = pd.text.split(HIDDEN).join("").replace(/\s+/g, " ").trim();
  const description = snippet
    ? (snippet.length > 150 ? snippet.slice(0, 147).replace(/\s+\S*$/, "") + "…" : snippet) + (noPrice(l) ? ` In ${town}.` : ` ${priceText(l)} in ${town}.`)
    : `${CONDITION_LABEL[l.condition] || ""} ${CATEGORY_LABEL[l.category] || "item"} for sale in ${town}${l.area ? ", " + l.area : ""}. Join Msika free to contact the seller.`;
  const img = l.photos && l.photos[0] ? photoURL(l, l.photos[0], "800x0") : null;
  return {
    // Always end with " | Msika"; shorten long titles at a word so the brand still shows in search results.
    title: title.length > 52 ? { absolute: title.slice(0, 51).replace(/\s+\S*$/, "").replace(/[\s—,·-]+$/, "") + "… | Msika" } : title,
    description,
    alternates: { canonical: `${SITE_URL}/listing/${l.id}` },
    openGraph: { title, description, url: `${SITE_URL}/listing/${l.id}`, type: "website", images: img ? [{ url: img }] : undefined },
  };
}

async function similar(l) {
  const pb = getPB();
  try {
    const near = await withRetry(() => pb.collection("listings").getList(1, 9, {
      filter: publicBase(pb) + " && " + pb.filter("category = {:c}", { c: l.category }),
      sort: "-refreshed_at", fields: LIST_FIELDS, skipTotal: true,
    }));
    const items = near.items.filter((x) => x.id !== l.id);
    items.sort((a, b) => (b.town === l.town) - (a.town === l.town));
    return items.slice(0, 8);
  } catch {
    return [];
  }
}

export default async function ListingPage({ params }) {
  const { id } = await params;
  if (!ID.test(id)) notFound();
  const l = await fetchListing(id);
  if (!l) {
    return (
      <div className="wrap">
        <div className="empty" style={{ marginTop: "var(--space-4)" }}>
          <h1 style={{ fontSize: "var(--text-h2)" }}>This listing isn't available.</h1>
          <p>It may have been sold or removed.</p>
          <Link className="btn btn-primary" href="/">Browse listings</Link>
        </div>
      </div>
    );
  }
  const seller = l.expand && l.expand.seller ? l.expand.seller : null;
  const [views, more, rating, pd] = await Promise.all([fetchViews(l.id), similar(l), seller ? fetchRating(seller.id) : { avg: 0, count: 0 }, publicDescription(l.id)]);
  const expired = daysLeft(l) <= 0;
  const attrs = attrsFor(l.category, l.subcategory).filter((d) => l.attrs && l.attrs[d.key] != null && l.attrs[d.key] !== "");
  const vid = youtubeId(l.video_url);
  const point = listingPoint(l);
  const photos = (l.photos || []).map((f) => ({ full: photoURL(l, f, "800x0"), thumb: photoURL(l, f, "400x400") }));
  const sold = l.status === "sold";
  const outOfStock = l.status === "out_of_stock";
  const town = TOWN_LABEL[l.town] || "Zambia";
  const sellerPublic = seller ? { id: seller.id, name: seller.name || "", town: seller.town || "" } : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: l.title,
    description: (pd && pd.text ? pd.text.split(HIDDEN).join("").replace(/\s+/g, " ").trim().slice(0, 500) : "") || `${l.title} for sale in ${town}`,
    image: photos.map((p) => p.full),
    itemCondition: l.condition === "new" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
    offers: noPrice(l) ? undefined : { "@type": "Offer", priceCurrency: "ZMW", price: l.is_free ? 0 : l.price, availability: sold ? "https://schema.org/SoldOut" : outOfStock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock", url: `${SITE_URL}/listing/${l.id}` },
  };

  const crumbLd = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Zambia", item: SITE_URL + landingPath("", "") },
      { "@type": "ListItem", position: 2, name: CATEGORY_LABEL[l.category] || "Listings", item: SITE_URL + landingPath("", l.category) },
      ...(l.town && l.town !== "other" ? [{ "@type": "ListItem", position: 3, name: `${CATEGORY_LABEL[l.category]} in ${town}`, item: SITE_URL + landingPath(l.town, l.category) }] : []),
    ],
  };

  return (
    <div className="wrap">
      {/* A Product needs a price (offers) to be valid for Google, so "Ask for price" items only get breadcrumbs. */}
      {noPrice(l) ? null : <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd).replace(/</g, "\\u003c") }} />
      <nav className="small muted" aria-label="Breadcrumb" style={{ paddingTop: "var(--space-2)" }}>
        <Link href="/">Home</Link> · <Link href={landingPath("", l.category)}>{CATEGORY_LABEL[l.category]}</Link>{SUBCAT_LABEL[l.subcategory] ? <> · <Link href={`/?category=${l.category}&sub=${l.subcategory}`}>{SUBCAT_LABEL[l.subcategory]}</Link></> : null} · <Link href={landingPath(TOWN_LABEL[l.town] && l.town !== "other" ? l.town : "", l.category)}>{town}</Link>
      </nav>
      <h1 className="d-title">{l.title}</h1>
      <div className="detail-top">
        <Gallery photos={photos} title={l.title} />

        <div className="stack">
          {sold ? <div className="notice sold" role="status"><strong>This item has been sold.</strong> Have a look at similar items below.</div>
            : outOfStock ? <div className="notice sold" role="status"><strong>Out of stock right now.</strong> Message the shop to ask when it&apos;s back, or look at similar items below.</div>
            : expired ? <div className="notice sold" role="status"><strong>This listing has expired.</strong> It may no longer be available.</div> : null}
          {l.pending ? <div className="notice" role="status">Waiting for approval. Only you can see this listing for now.</div> : null}
          <div className="d-price">{priceText(l)}{l.negotiable && !l.is_free ? <span className="tag">Negotiable</span> : null}{l.featured ? <span className="badge-inline featured" style={{ marginLeft: "var(--space-1)", verticalAlign: "middle" }}>Featured</span> : null}</div>
          <p className="small"><Link href={`/?category=${l.category}&town=${l.town}`}>{town}{l.area ? " / " + l.area : ""}</Link></p>
          <table className="info-table">
            <tbody>
              <tr><th scope="row">Listing no.</th><td className="listing-no">{l.id.toUpperCase()}</td></tr>
              <tr><th scope="row">Posted</th><td>{new Date(String(l.refreshed_at || l.created).replace(" ", "T")).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} <span className="muted">{`(${ago(l.refreshed_at || l.created)})`}</span></td></tr>
              <tr><th scope="row">Category</th><td><Link href={`/?category=${l.category}`}>{CATEGORY_LABEL[l.category]}</Link>{SUBCAT_LABEL[l.subcategory] ? <> › <Link href={`/?category=${l.category}&sub=${l.subcategory}`}>{SUBCAT_LABEL[l.subcategory]}</Link></> : null}</td></tr>
              <tr><th scope="row">Condition</th><td>{CONDITION_LABEL[l.condition]}</td></tr>
              {attrs.map((d) => (
                <tr key={d.key}><th scope="row">{d.label}</th><td>{d.key === "mileage" ? Number(l.attrs[d.key]).toLocaleString("en-US") + " km" : String(l.attrs[d.key])}</td></tr>
              ))}
              <tr><th scope="row">Price</th><td>{priceText(l)}{l.negotiable && !l.is_free ? " (negotiable)" : ""}</td></tr>
              <tr><th scope="row">Views</th><td>{views.toLocaleString("en-US")}</td></tr>
            </tbody>
          </table>
        </div>

        <div className="stack seller-col">
          <div className="card seller-card">
            <div className="seller-head">
              <Avatar user={seller} size="lg" />
              <div>
                {seller ? <Link href={`/seller/${seller.id}`}>{seller.name || "Seller"}</Link> : <strong>Seller</strong>}
                {seller && seller.is_shop ? <div><span className="shop-badge" title="A local shop selling brand-new stock">Shop</span></div> : null}
                {seller && seller.trusted ? <TrustedBadge /> : null}
                {seller && seller.phone_verified ? <div><PhoneBadge /></div> : null}
                {rating.count ? <div><Stars value={rating.avg} /> <span className="small muted">{rating.avg.toFixed(1)} · {rating.count} {rating.count === 1 ? "review" : "reviews"}</span></div> : seller ? <div className="small muted nowrap-lines"><span>New seller</span> <span>· no reviews yet</span></div> : null}
                <div className="small muted nowrap-lines">{seller && seller.town ? <span>{TOWN_LABEL[seller.town]} · </span> : null}{seller ? <span>{"Member since " + memberSince(seller.created)}</span> : null}</div>
                {seller ? <Link className="small" href={`/seller/${seller.id}`}>{seller.is_shop ? "View shop →" : "See all their items"}</Link> : null}
              </div>
            </div>
            <ListingActions listing={{ id: l.id, title: l.title, price: l.price, is_free: l.is_free, status: l.status, stock: !!l.stock, seller: l.seller, refreshed_at: l.refreshed_at, created: l.created, pending: !!l.pending }} seller={sellerPublic} />
          </div>
          <div className="notice">
            Meet in a busy public place. Check the item before you pay. Never send money in advance. <Link href="/safety">More safety tips</Link>
          </div>
        </div>
      </div>

      <DetailTabs tabs={["Description", "Location", ...(vid ? ["Video"] : [])]}>
        <MemberDescription listingId={l.id} publicText={pd.text} masked={pd.hidden} />
        <>
          <ListingMap center={point} label={`Approximate area: ${town}${l.area ? ", " + l.area : ""}`} />
          <p className="small muted">{town}{l.area ? ", " + l.area : ""} — approximate area, not an exact address.</p>
        </>
        {vid ? (
          <div className="video">
            <iframe src={`https://www.youtube-nocookie.com/embed/${vid}`} title={`Video of ${l.title}`} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
        ) : null}
      </DetailTabs>

      {more.length ? (
        <section className="section">
          <h2 style={{ fontSize: "var(--text-h3)" }}>Similar items</h2>
          <div className="grid">{more.map((x) => <ListingCard key={x.id} l={x} />)}</div>
        </section>
      ) : null}
    </div>
  );
}
