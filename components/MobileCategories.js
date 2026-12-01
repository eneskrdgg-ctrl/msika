import Link from "next/link";
import { CATEGORIES, ATTRS, TOWNS } from "@/lib/labels";
import { paramsToQuery } from "@/lib/params";
import CategoryIcon from "./CategoryIcon";

const TOWN_LABEL = Object.fromEntries(TOWNS);
const href = (p) => { const q = paramsToQuery(p); return "/" + (q ? "?" + q : ""); };

/** Phone home: full-width category list with icons and counts. */
export function MobileCategoryList({ counts = {} }) {
  return (
    <nav className="m-cats mobile-only" aria-label="Categories">
      <ul>
        {CATEGORIES.map(([v, label], i) => (
          <li key={v}>
            <Link href={href({ category: v })}>
              <span className={"m-ico c-" + (i % 4)}><CategoryIcon cat={v} /></span>
              <span className="m-name">{label}</span>
              {counts[v] ? <span className="m-n">{counts[v].toLocaleString("en-US")}</span> : null}
              <span className="m-chev" aria-hidden="true">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Phone browse: shortcut chips for the current category (types/brands, then towns). */
export function MobileQuickLinks({ params }) {
  if (!params.category) return null;
  const quick = (ATTRS[params.category] || []).find((d) => d.type === "select" && d.filter);
  const links = [];
  if (quick) for (const o of quick.options) links.push([o, href({ category: params.category, attrs: { [quick.key]: o } }), params.attrs && params.attrs[quick.key] === o]);
  for (const t of ["lusaka", "kitwe", "ndola", "livingstone", "kabwe", "chingola"]) links.push([TOWN_LABEL[t], href({ category: params.category, town: t }), params.town === t]);
  return (
    <nav className="chips mobile-only" aria-label="Shortcuts">
      <Link className="chip" href={href({})}>‹ All categories</Link>
      {links.map(([label, h, on]) => <Link key={label} className="chip" href={h} aria-current={on ? "true" : undefined}>{label}</Link>)}
    </nav>
  );
}
