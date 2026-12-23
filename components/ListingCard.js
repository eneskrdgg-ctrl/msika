import Link from "next/link";
import { photoURL } from "@/lib/pb";
import { priceText, TOWN_LABEL, ago } from "@/lib/labels";
import FavButton from "./FavButton";
import SellerStars from "./SellerStars";
import ShopBadge from "./ShopBadge";

export default function ListingCard({ l, showFav = true }) {
  const img = l.photos && l.photos[0] ? photoURL(l, l.photos[0], "400x400") : null;
  const sold = l.status === "sold";
  return (
    <div className={"lcard" + (sold ? " is-sold" : "") + (l.featured && !sold ? " is-featured" : "")}>
      <Link href={`/listing/${l.id}`} style={{ textDecoration: "none", color: "inherit", display: "flex", flexDirection: "column" }}>
        <div className="ph">
          {img ? <img src={img} alt={l.title} loading="lazy" width="400" height="400" /> : <div className="noimg" aria-hidden="true">{(l.title || "?").trim()[0]?.toUpperCase()}</div>}
          {sold ? <span className="badge sold">Sold</span> : l.featured ? <span className="badge featured">Featured</span> : l.condition === "new" ? <span className="badge">New</span> : null}
        </div>
        <div className="body">
          <div className="price">
            {priceText(l)}
            {l.negotiable && !l.is_free ? <span className="tag">Neg.</span> : null}
          </div>
          <div className="title">{l.title}</div>
          <span className="seller-line"><ShopBadge sellerId={l.seller} /><SellerStars sellerId={l.seller} /></span>
          <div className="meta"><span className="ellipsis">{TOWN_LABEL[l.town] || "Zambia"}{l.area ? ", " + l.area : ""}</span><span className="when">{ago(l.refreshed_at || l.created)}</span></div>
        </div>
      </Link>
      {showFav ? <div className="fav"><FavButton listingId={l.id} compact /></div> : null}
    </div>
  );
}
