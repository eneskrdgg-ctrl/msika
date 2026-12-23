import Link from "next/link";
import { CATEGORIES, TOWNS, SUBCATS } from "@/lib/labels";
import { paramsToQuery } from "@/lib/params";

const TOP_TOWNS = ["lusaka", "kitwe", "ndola", "livingstone", "kabwe"];
const TOWN_LABEL = Object.fromEntries(TOWNS);

function href(p) {
  const q = paramsToQuery(p);
  return "/" + (q ? "?" + q : "");
}

/** Expandable category tree: each category opens to show quick links (brands, types, towns). */
export default function CategoryTree({ counts = {}, current = {} }) {
  const total = Object.values(counts).reduce((a, b) => a + (b || 0), 0);
  return (
    <nav className="cat-tree" aria-label="Categories">
      <h2 className="side-h">Categories</h2>
      <ul>
        <li>
          <Link href="/" className={"cat-all" + (!current.category ? " on" : "")}>
            <span>All categories</span>{total ? <span className="n">{total.toLocaleString("en-US")}</span> : null}
          </Link>
        </li>
        {CATEGORIES.map(([v, label]) => {
          const subs = SUBCATS[v] || [];
          const open = current.category === v;
          const none = counts[v] === 0 && !open;
          return (
            <li key={v} className={none ? "cat-none" : undefined}>
              <details open={open}>
                <summary className={open ? "on" : ""}>
                  <span>{label}</span>
                  {counts[v] ? <span className="n">{counts[v].toLocaleString("en-US")}</span> : null}
                </summary>
                <ul className="sub">
                  <li><Link href={href({ category: v })} aria-current={open && !current.sub && !current.town ? "true" : undefined}>All in {label}</Link></li>
                  {subs.map(([sv, sl]) => (
                    <li key={sv}><Link href={href({ category: v, sub: sv })} aria-current={open && current.sub === sv ? "true" : undefined}>{sl}</Link></li>
                  ))}
                  {TOP_TOWNS.map((t) => (
                    <li key={t}><Link className="muted" href={href({ category: v, sub: open ? current.sub : undefined, town: t })} aria-current={open && current.town === t ? "true" : undefined}>in {TOWN_LABEL[t]}</Link></li>
                  ))}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
