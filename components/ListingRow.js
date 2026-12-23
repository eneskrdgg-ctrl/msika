import Link from "next/link";
import { photoURL } from "@/lib/pb";
import { priceText, TOWN_LABEL, attrsFor, CONDITION_LABEL, SUBCAT_LABEL, parseDate } from "@/lib/labels";
import FavButton from "./FavButton";
import SellerStars from "./SellerStars";
import ShopBadge from "./ShopBadge";

function shortDate(s) {
  const t = parseDate(s);
  if (!t) return "";
  const d = new Date(t);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** Dense list row: photo, title with key details, price, place and date. */
export default function ListingRow({ l }) {
  const img = l.photos && l.photos[0] ? photoURL(l, l.photos[0], "400x400") : null;
  const specs = attrsFor(l.category, l.subcategory).filter((d) => l.attrs && l.attrs[d.key] != null && l.attrs[d.key] !== "").slice(0, 3)
    .map((d) => (d.key === "mileage" ? Number(l.attrs[d.key]).toLocaleString("en-US") + " km" : String(l.attrs[d.key])));
  return (
    <li className={"lrow" + (l.featured ? " is-featured" : "") + (l.status === "sold" ? " is-sold" : "")}>
      <Link href={`/listing/${l.id}`} className="lrow-link">
        <span className="lrow-ph">{img ? <img src={img} alt="" loading="lazy" width="120" height="96" /> : <span className="noimg" aria-hidden="true">{(l.title || "?")[0]}</span>}</span>
        <span className="lrow-main">
          <span className="lrow-title">{l.featured ? <span className="badge-inline featured">Featured</span> : null}{l.title}</span>
          <span className="lrow-specs muted small">{[SUBCAT_LABEL[l.subcategory], CONDITION_LABEL[l.condition], ...specs].filter(Boolean).join(" · ")}</span>
          <span className="seller-line"><ShopBadge sellerId={l.seller} /><SellerStars sellerId={l.seller} /></span>
        </span>
        <span className="lrow-price price">{priceText(l)}{l.negotiable && !l.is_free ? <span className="tag">Neg.</span> : null}</span>
        <span className="lrow-place small"><span>{TOWN_LABEL[l.town] || "Zambia"}</span>{l.area ? <span className="muted">{l.area}</span> : null}</span>
        <span className="lrow-date small muted">{shortDate(l.refreshed_at || l.created)}</span>
      </Link>
      <span className="lrow-fav"><FavButton listingId={l.id} compact /></span>
    </li>
  );
}
