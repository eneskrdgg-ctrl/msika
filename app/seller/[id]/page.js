import Link from "next/link";
import { notFound } from "next/navigation";
import ListingCard from "@/components/ListingCard";
import { Avatar } from "@/components/Chrome";
import { fetchUser, getPB, withRetry } from "@/lib/pb";
import { TOWN_LABEL, memberSince, waLink, SITE_URL } from "@/lib/labels";
import { WhatsAppIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";
const ID = /^[a-z0-9]{15}$/;

async function load(id) {
  if (!ID.test(id)) return null;
  const u = await fetchUser(id).catch(() => null);
  if (!u || u.banned) return null;
  const pb = getPB();
  const fields = "id,collectionId,collectionName,title,price,is_free,negotiable,town,area,photos,status,condition,created";
  const [active, sold] = await Promise.all([
    withRetry(() => pb.collection("listings").getList(1, 60, { filter: pb.filter('seller = {:s} && status = "active"', { s: id }), sort: "-created", fields })).catch(() => ({ items: [], totalItems: 0 })),
    withRetry(() => pb.collection("listings").getList(1, 1, { filter: pb.filter('seller = {:s} && status = "sold"', { s: id }), fields: "id" })).catch(() => ({ totalItems: 0 })),
  ]);
  return { u, active, soldCount: sold.totalItems };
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
  const { u, active, soldCount } = d;
  const name = u.name || "This seller";
  const wa = u.phone ? waLink(u.phone, `Hi ${name.split(" ")[0]}, I found you on Msika. ${SITE_URL}/seller/${u.id}`) : null;
  return (
    <div className="wrap">
      <div className="profile-head">
        <Avatar user={u} size="lg" />
        <div className="who">
          <h1 style={{ fontSize: "var(--text-h2)" }}>{name}</h1>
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
    </div>
  );
}
