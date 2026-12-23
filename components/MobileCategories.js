import Link from "next/link";
import { CATEGORIES, TOWNS, SUBCATS } from "@/lib/labels";
import { paramsToQuery } from "@/lib/params";
import CategoryIcon from "./CategoryIcon";
import { landingPath } from "@/lib/seo";

const TOWN_LABEL = Object.fromEntries(TOWNS);
const href = (p) => { const q = paramsToQuery(p); return "/" + (q ? "?" + q : ""); };

// Each category gets its own solid colour circle (Msika palette, not anyone else's).
const COLORS = ["#E57B1E", "#C8262F", "#0E8A7E", "#5B5BD6", "#0D6B3F", "#8E44AD", "#2F80ED", "#27AE60", "#D35400", "#16A085", "#B7950B", "#C0392B", "#6D4C41", "#1E8449", "#2E86C1", "#7D3C98", "#AF601A", "#566573"];

/** Phone home: a directory of every category, each with its types listed underneath. */
export function MobileCategoryList({ counts = {} }) {
  return (
    <nav className="m-dir mobile-only" aria-label="Categories">
      <ul>
        {CATEGORIES.map(([v, label], i) => {
          const subs = (SUBCATS[v] || []).map(([, l]) => l).join(", ");
          return (
            <li key={v}>
              <Link href={`/category/${v}`}>
                <span className="m-circle" style={{ background: COLORS[i % COLORS.length] }}><CategoryIcon cat={v} size={24} /></span>
                <span className="m-text">
                  <span className="m-title">{label}{counts[v] ? <span className="m-n">{counts[v].toLocaleString("en-US")}</span> : null}</span>
                  {subs ? <span className="m-subs">{subs}</span> : null}
                </span>
                <span className="m-chev" aria-hidden="true">›</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Phone browse: shortcut chips for the current category (types/brands, then towns). */
export function MobileQuickLinks({ params }) {
  if (!params.category) return null;
  const links = [];
  for (const [sv, sl] of SUBCATS[params.category] || []) links.push([sl, href({ category: params.category, sub: sv }), params.sub === sv]);
  for (const t of ["lusaka", "kitwe", "ndola", "livingstone", "kabwe", "chingola"]) links.push(["in " + TOWN_LABEL[t], href({ category: params.category, sub: params.sub, town: t }), params.town === t]);
  return (
    <nav className="chips mobile-only" aria-label="Shortcuts">
      <Link className="chip" href={href({})}>‹ All categories</Link>
      {links.map(([label, h, on]) => <Link key={label} className="chip" href={h} aria-current={on ? "true" : undefined}>{label}</Link>)}
    </nav>
  );
}

/** Computer home: a colourful row of category tiles above the listings. */
export function DesktopCategoryTiles({ counts = {} }) {
  return (
    <nav className="d-cats desktop-only" aria-label="Browse categories">
      {CATEGORIES.map(([v, label], i) => (
        <Link key={v} href={landingPath("", v)} className="d-cat">
          <span className="m-circle" style={{ background: COLORS[i % COLORS.length] }}><CategoryIcon cat={v} size={26} /></span>
          <span className="d-cat-t">{label}</span>
          {counts[v] ? <span className="d-cat-n">{counts[v].toLocaleString("en-US")}</span> : null}
        </Link>
      ))}
    </nav>
  );
}
