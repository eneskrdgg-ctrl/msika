import Link from "next/link";
import { notFound } from "next/navigation";
import ListingCard from "@/components/ListingCard";
import { Avatar } from "@/components/Chrome";
import { fetchUser, fetchRating, getPB, withRetry, publicBase, LIST_FIELDS } from "@/lib/pb";
import { TOWN_LABEL, memberSince, waLink, SITE_URL } from "@/lib/labels";
import { WhatsAppIcon } from "@/components/Icons";
import { Stars, TrustedBadge } from "@/components/Badges";
import ReviewForm from "@/components/ReviewForm";
import { ago } from "@/lib/labels";

export const dynamic = "force-dynamic";
const ID = /^[a-z0-9]{15}$/;

async function load(id) {
  if (!ID.test(id)) return null;
  const u = await fetchUser(id); // a network failure throws to the error page; only 404 means "not found"
  if (!u || u.banned) return null;
  const pb = getPB();
  const [active, sold] = await Promise.all([
    withRetry(() => pb.collection("listings").getList(1, 60, { filter: publicBase(pb) + " && " + pb.filter("seller = {:s}", { s: id }), sort: "-refreshed_at", fields: LIST_FIELDS })),
    withRetry(() => pb.collection("listings").getList(1, 1, { filter: pb.filter('seller = {:s} && status = "sold"', { s: id }), fields: "id" })).catch(() => ({ totalItems: 0 })),
  ]);
  const [rating, reviews] = await Promise.all([
    fetchRating(id),
    withRetry(() => pb.collection("reviews").getList(1, 20, { filter: pb.filter("seller = {:s}", { s: id }), sort: "-created", expand: "reviewer", fields: "id,rating,text,created,expand.reviewer.id,expand.reviewer.name,expand.reviewer.avatar,expand.reviewer.collectionId" })).catch(() => ({ items: [] })),
  ]);
  return { u, active, soldCount: sold.totalItems, rating, reviews: reviews.items };
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const d = await load(id);
  if (!d) return { title: "Seller not found", robots: { index: false } };
  const name = d.u.name || "A seller";
  const town = TOWN_LABEL[d.u.town] || "Zambia";
  return {
    title: `${name} — items for sale in ${town}`,
    description: `See what ${name} is selling on Msika. ${d.active.totalItems} items in ${town}.`,
    alternates: { canonical: `${SITE_URL}/seller/${id}` },
  };
}

export default async function SellerPage({ params }) {
  const { id } = await params;
  const d = await load(id);
  if (!d) notFound();
  const { u, active, soldCount, rating, reviews } = d;
  const name = u.name || "This seller";
  const wa = u.phone ? waLink(u.phone, `Hi ${name.split(" ")[0]}, I found you on Msika. ${SITE_URL}/seller/${u.id}`) : null;
  return (
    <div className="wrap">
      <div className="profile-head">
        <Avatar user={u} size="lg" />
        <div className="who">
          <h1 style={{ fontSize: "var(--text-h2)" }}>{name}</h1>
          <div className="row">
            {u.trusted ? <TrustedBadge /> : null}
            {rating.count ? <span><Stars value={rating.avg} /> <span className="small muted">{rating.avg.toFixed(1)} · {rating.count} {rating.count === 1 ? "review" : "reviews"}</span></span> : <span className="small muted">No reviews yet</span>}
          </div>
          <p className="small muted">
            {u.town ? TOWN_LABEL[u.town] + " · " : ""}Member since {memberSince(u.created)} · {active.totalItems} {active.totalItems === 1 ? "item" : "items"} for sale{soldCount ? ` · ${soldCount} sold` : ""}
          </p>
        </div>
        {wa ? <a className="btn btn-primary" href={wa} target="_blank" rel="noopener"><WhatsAppIcon /> WhatsApp</a> : null}
      </div>
      {active.items.length ? (
        <div className="grid">{active.items.map((l) => <ListingCard key={l.id} l={l} />)}</div>
      ) : (
        <div className="empty"><p>{name} has nothing for sale right now.</p><Link className="btn" href="/">Browse listings</Link></div>
      )}
      <section className="section" aria-labelledby="rv-h">
        <h2 id="rv-h" style={{ fontSize: "var(--text-h3)" }}>Reviews</h2>
        {reviews.length ? (
          <ul className="reviews">
            {reviews.map((r) => (
              <li key={r.id} className="card">
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <strong>{r.expand?.reviewer?.name || "Msika user"}</strong>
                  <span className="small muted">{ago(r.created)}</span>
                </div>
                <Stars value={r.rating} />
                {r.text ? <p className="desc">{r.text}</p> : null}
              </li>
            ))}
          </ul>
        ) : <p className="small muted">No reviews yet.</p>}
        <ReviewForm sellerId={u.id} sellerName={name.split(" ")[0]} />
      </section>
    </div>
  );
}
