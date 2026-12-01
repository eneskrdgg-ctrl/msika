import Link from "next/link";
import { notFound } from "next/navigation";
import ListingCard from "@/components/ListingCard";
import Gallery from "@/components/Gallery";
import ListingActions from "@/components/ListingActions";
import { Avatar } from "@/components/Chrome";
import { fetchListing, fetchViews, getPB, photoURL, withRetry } from "@/lib/pb";
import { CATEGORY_LABEL, CONDITION_LABEL, TOWN_LABEL, priceText, ago, memberSince, SITE_URL } from "@/lib/labels";

export const dynamic = "force-dynamic";

const ID = /^[a-z0-9]{15}$/;

export async function generateMetadata({ params }) {
  const { id } = await params;
  if (!ID.test(id)) return { title: "Listing not found" };
  const l = await fetchListing(id).catch(() => null);
  if (!l) return { title: "Listing not available", robots: { index: false } };
  const town = TOWN_LABEL[l.town] || "Zambia";
  const title = l.is_free ? `${l.title} — Free in ${town}` : `${l.title} — ${priceText(l)} in ${town}`;
  const description = (l.description || "").trim().slice(0, 150) || `${CONDITION_LABEL[l.condition] || ""} ${CATEGORY_LABEL[l.category] || "item"} for sale in ${town}${l.area ? ", " + l.area : ""}. Contact the seller on WhatsApp.`;
  const img = l.photos && l.photos[0] ? photoURL(l, l.photos[0], "800x0") : null;
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/listing/${l.id}` },
    openGraph: { title, description, url: `${SITE_URL}/listing/${l.id}`, type: "website", images: img ? [{ url: img }] : undefined },
  };
}

async function similar(l) {
  const pb = getPB();
  const fields = "id,collectionId,collectionName,title,price,is_free,negotiable,town,area,photos,status,condition,created";
  try {
    const near = await withRetry(() => pb.collection("listings").getList(1, 8, {
      filter: pb.filter('status = "active" && category = {:c} && id != {:id}', { c: l.category, id: l.id }),
      sort: "-created", fields, skipTotal: true,
    }));
    const items = near.items;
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
  const [views, more] = await Promise.all([fetchViews(l.id), similar(l)]);
  const photos = (l.photos || []).map((f) => ({ full: photoURL(l, f, "800x0"), thumb: photoURL(l, f, "400x400") }));
  const sold = l.status === "sold";
  const town = TOWN_LABEL[l.town] || "Zambia";
  const sellerPublic = seller ? { id: seller.id, name: seller.name || "", phone: seller.phone || "", town: seller.town || "" } : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: l.title,
    description: l.description || undefined,
    image: photos.map((p) => p.full),
    itemCondition: l.condition === "new" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
    offers: { "@type": "Offer", priceCurrency: "ZMW", price: l.is_free ? 0 : l.price, availability: sold ? "https://schema.org/SoldOut" : "https://schema.org/InStock", url: `${SITE_URL}/listing/${l.id}` },
  };

  return (
    <div className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="small muted" aria-label="Breadcrumb" style={{ paddingTop: "var(--space-2)" }}>
        <Link href="/">Home</Link> · <Link href={`/?category=${l.category}`}>{CATEGORY_LABEL[l.category]}</Link> · <Link href={`/?category=${l.category}&town=${l.town}`}>{town}</Link>
      </nav>
      <div className="detail">
        <Gallery photos={photos} title={l.title} />
        <div className="stack">
          {sold ? <div className="notice sold" role="status"><strong>This item has been sold.</strong> Have a look at similar items below.</div> : null}
          <div className="d-price">{priceText(l)}{l.negotiable && !l.is_free ? <span className="tag">Negotiable</span> : null}</div>
          <h1 style={{ fontSize: "var(--text-h2)" }}>{l.title}</h1>
          <div className="facts">
            <span className="fact">{CONDITION_LABEL[l.condition]}</span>
            <span className="fact">{CATEGORY_LABEL[l.category]}</span>
            <span className="fact">{town}{l.area ? " · " + l.area : ""}</span>
          </div>
          <p className="small muted">Posted {ago(l.created)} · {views.toLocaleString("en-US")} {views === 1 ? "view" : "views"}</p>
          {l.description ? <p className="desc">{l.description}</p> : null}

          <div className="card seller-card">
            <div className="seller-head">
              <Avatar user={seller} size="lg" />
              <div>
                {seller ? <Link href={`/seller/${seller.id}`}>{seller.name || "Seller"}</Link> : <strong>Seller</strong>}
                <div className="small muted">{seller && seller.town ? TOWN_LABEL[seller.town] + " · " : ""}{seller ? "Member since " + memberSince(seller.created) : ""}</div>
                {seller ? <Link className="small" href={`/seller/${seller.id}`}>See all their items</Link> : null}
              </div>
            </div>
            <ListingActions listing={{ id: l.id, title: l.title, price: l.price, is_free: l.is_free, status: l.status, seller: l.seller }} seller={sellerPublic} />
          </div>

          <div className="notice">
            Meet in a busy public place. Check the item before you pay. Never send money in advance. <Link href="/safety">More safety tips</Link>
          </div>
        </div>
      </div>

      {more.length ? (
        <section className="section">
          <h2 style={{ fontSize: "var(--text-h3)" }}>Similar items</h2>
          <div className="grid">{more.map((x) => <ListingCard key={x.id} l={x} />)}</div>
        </section>
      ) : null}
    </div>
  );
}
