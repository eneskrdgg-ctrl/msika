// Phone home page sections under the category directory: grey header band, white body, "Show all ›".
import Link from "next/link";
import { photoURL } from "@/lib/pb";
import { priceText, TOWN_LABEL } from "@/lib/labels";

export function MSection({ title, more, moreLabel = "Show all", children, action }) {
  return (
    <section className="m-sec">
      <div className="m-sec-h"><h2>{title}</h2>{action}</div>
      <div className="m-sec-b">{children}</div>
      {more ? <Link className="m-more" href={more}><span>{moreLabel}</span><span aria-hidden="true">›</span></Link> : null}
    </section>
  );
}

const Pin = () => (<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" /></svg>);

/** Compact rows: photo left, title, then place and price. */
export function MRows({ items }) {
  return (
    <ul className="m-rows">
      {items.map((l) => {
        const img = l.photos && l.photos[0] ? photoURL(l, l.photos[0], "300x300") : null;
        return (
          <li key={l.id}>
            <Link href={`/listing/${l.id}`}>
              <span className="m-rows-ph">{img ? <img src={img} alt="" loading="lazy" width="104" height="88" /> : <span className="noimg" aria-hidden="true">{(l.title || "?")[0]}</span>}</span>
              <span className="m-rows-t">
                <span className="m-rows-title">{l.featured ? <span className="badge-inline featured">Featured</span> : null}{l.title}</span>
                <span className="m-rows-foot">
                  <span className="m-rows-place"><Pin />{[TOWN_LABEL[l.town] || "Zambia", l.area].filter(Boolean).join(", ")}</span>
                  <span className="m-rows-price">{priceText(l)}</span>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Two-row strip of photo tiles that scrolls sideways. */
export function MShowcase({ items }) {
  return (
    <div className="m-strip" role="list">
      {items.map((l) => {
        const img = l.photos && l.photos[0] ? photoURL(l, l.photos[0], "400x400") : null;
        return (
          <Link role="listitem" key={l.id} href={`/listing/${l.id}`} className="m-tile">
            <span className="m-tile-ph">{img ? <img src={img} alt="" loading="lazy" width="200" height="160" /> : <span className="noimg" aria-hidden="true">{(l.title || "?")[0]}</span>}</span>
            <span className="m-tile-t">{l.title}</span>
          </Link>
        );
      })}
    </div>
  );
}

const QUICK = [
  ["Free stuff", "/?free=1", "free", "#0D6B3F", "M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H8a2.5 2.5 0 1 1 0-5c3 0 4 5 4 5ZM12 7h4a2.5 2.5 0 1 0 0-5c-3 0-4 5-4 5Z"],
  ["Last 48 hours", "/?days=2", "days2", "#5D6B63", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2"],
];
/** Shortcut rows styled like the category directory. */
export function MQuickLinks({ counts = {} }) {
  const items = QUICK.filter(([, , key]) => counts[key] > 0);
  if (!items.length) return null;
  return (
    <nav className="m-dir m-quick" aria-label="Shortcuts">
      <ul>
        {items.map(([label, href, , color, d]) => (
          <li key={href}>
            <Link href={href}>
              <span className="m-circle" style={{ background: color }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg></span>
              <span className="m-text"><span className="m-title">{label}</span></span>
              <span className="m-chev" aria-hidden="true">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
