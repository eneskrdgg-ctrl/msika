import Link from "next/link";
import { getPB, withRetry, publicBase, LIST_FIELDS, fetchTownCatCounts, countFor } from "@/lib/pb";
import { SITE_URL, CATEGORIES, CATEGORY_LABEL, priceText } from "@/lib/labels";
import { PLACES, placeLabel, landingPath, landingTitle, landingDescription, landingIntro, landingFaq } from "@/lib/seo";
import ListingCard from "./ListingCard";

const n = (x) => (x ? ` (${x.toLocaleString("en-US")})` : "");

export async function landingData(town, cat) {
  const pb = getPB();
  const parts = [publicBase(pb)];
  const vals = {};
  if (town) { parts.push("town = {:t}"); vals.t = town; }
  if (cat) { parts.push("category = {:c}"); vals.c = cat; }
  const [list, counts] = await Promise.all([
    withRetry(() => pb.collection("listings").getList(1, 24, { filter: pb.filter(parts.join(" && "), vals), sort: "-featured,-refreshed_at", fields: LIST_FIELDS })).catch(() => ({ items: [], totalItems: 0 })),
    fetchTownCatCounts().catch(() => null),
  ]);
  return { items: list.items, total: list.totalItems, counts };
}

/** Metadata shared by the /for-sale pages. Thin pages (a town and category with nothing in it) stay out of Google. */
export function landingMeta(town, cat, total) {
  const title = landingTitle(town, cat);
  const description = landingDescription(town, cat, total);
  const url = SITE_URL + landingPath(town, cat);
  return {
    title: { absolute: `${title} | Msika` },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
    robots: town && cat && !total ? { index: false, follow: true } : undefined,
  };
}

export default function Landing({ town, cat, items, total, counts }) {
  const where = placeLabel(town);
  const title = landingTitle(town, cat);
  const intro = landingIntro(town, cat);
  const faq = landingFaq(town, cat);
  const browse = "/?" + new URLSearchParams({ ...(cat ? { category: cat } : {}), ...(town ? { town } : {}) }).toString();

  const crumbs = [{ name: "Home", path: "/" }, { name: "Zambia", path: landingPath("", "") }];
  if (town) crumbs.push({ name: where, path: landingPath(town, "") });
  if (cat) crumbs.push({ name: CATEGORY_LABEL[cat], path: landingPath(town, cat) });
  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: SITE_URL + c.path })) },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  if (items.length) ld.push({
    "@context": "https://schema.org", "@type": "ItemList", name: title, numberOfItems: total,
    itemListElement: items.slice(0, 20).map((l, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/listing/${l.id}`, name: `${l.title} — ${priceText(l)}` })),
  });

  // Links to the same category in other towns, and other categories in this town.
  const towns = PLACES.filter((t) => t !== town).map((t) => ({ t, c: countFor(counts, t, cat) })).sort((a, b) => b.c - a.c || PLACES.indexOf(a.t) - PLACES.indexOf(b.t));
  const cats = CATEGORIES.map(([c]) => c).filter((c) => c !== cat).map((c) => ({ c, k: countFor(counts, town, c) })).sort((a, b) => b.k - a.k);

  return (
    <div className="wrap landing">
      {ld.map((x, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(x).replace(/</g, "\\u003c") }} />)}
      <nav className="small muted crumbs" aria-label="Breadcrumb">
        {crumbs.map((c, i) => <span key={c.path}>{i ? " › " : ""}{i < crumbs.length - 1 ? <Link href={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}</span>)}
      </nav>
      <header className="landing-head">
        <h1>{title}</h1>
        <p className="muted">{total ? `${total.toLocaleString("en-US")} ${total === 1 ? "listing" : "listings"} right now` : "Be one of the first to post here"} · Prices in Kwacha · Free to post</p>
      </header>

      {items.length ? (
        <>
          <div className="grid">{items.map((l) => <ListingCard key={l.id} l={l} />)}</div>
          {total > items.length ? <p style={{ marginTop: "var(--space-2)" }}><Link className="btn" href={browse}>See all {total.toLocaleString("en-US")} with filters →</Link></p> : null}
        </>
      ) : (
        <div className="card stack landing-empty">
          <p><strong>No {cat ? CATEGORY_LABEL[cat].toLowerCase() : "listings"} in {where} yet.</strong> Got something to sell? Your ad will be the first one buyers here see.</p>
          <p><Link className="btn btn-primary" href="/sell">Post a free ad</Link></p>
        </div>
      )}

      <section className="landing-text prose" aria-labelledby="about-h">
        <h2 id="about-h">{cat ? `About buying ${CATEGORY_LABEL[cat].toLowerCase()} in ${where}` : `About Msika in ${where}`}</h2>
        {intro.map((p, i) => <p key={i}>{p}</p>)}
        <p><Link href="/sell">Sell for free</Link> · <Link href="/safety">Safety tips</Link></p>
      </section>

      <section className="landing-links" aria-labelledby="towns-h">
        <h2 id="towns-h">{cat ? `${CATEGORY_LABEL[cat]} in other towns` : "Other towns"}</h2>
        <ul className="link-cloud">
          {town ? <li><Link href={landingPath("", cat)}>All of Zambia{n(countFor(counts, "", cat))}</Link></li> : null}
          {towns.map(({ t, c }) => <li key={t}><Link href={landingPath(t, cat)}>{placeLabel(t)}{n(c)}</Link></li>)}
        </ul>
      </section>

      <section className="landing-links" aria-labelledby="cats-h">
        <h2 id="cats-h">{cat ? `More for sale in ${where}` : `Categories in ${where}`}</h2>
        <ul className="link-cloud">
          {cat ? <li><Link href={landingPath(town, "")}>Everything in {where}{n(countFor(counts, town, ""))}</Link></li> : null}
          {cats.map(({ c, k }) => <li key={c}><Link href={landingPath(town, c)}>{CATEGORY_LABEL[c]}{n(k)}</Link></li>)}
        </ul>
      </section>

      <section className="landing-faq prose" aria-labelledby="faq-h">
        <h2 id="faq-h">Questions</h2>
        {faq.map((f) => (
          <details key={f.q}>
            <summary><strong>{f.q}</strong></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
