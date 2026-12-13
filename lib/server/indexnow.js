// IndexNow: tells Bing, Yandex, Seznam and Naver about new and changed pages within minutes.
// The key is public by design (it is served at /<key>.txt); it only proves we own the site.
import { getPB, publicBase } from "../pb";
import { SITE_URL, CATEGORIES, pbDate } from "../labels";
import { PLACES, landingPath } from "../seo";

const KEY = "eef78493c4804022d9ed65058e41a7ba";
let last = 0;

async function submit(urls) {
  if (!urls.length) return;
  for (let i = 0; i < urls.length; i += 9000) {
    try {
      const r = await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host: new URL(SITE_URL).host, key: KEY, keyLocation: `${SITE_URL}/${KEY}.txt`, urlList: urls.slice(i, i + 9000) }),
      });
      console.log("[indexnow]", r.status, urls.length, "urls");
    } catch (e) { console.log("[indexnow] failed", e && e.message); }
  }
}

/** First run after a start: the main pages. Then every hour: listings and posts that changed since the last run. */
export async function runIndexNow() {
  const pb = getPB();
  const since = last ? new Date(last - 5 * 60 * 1000) : null;
  const urls = [];
  if (!since) {
    urls.push(SITE_URL + "/", SITE_URL + landingPath("", ""));
    for (const [c] of CATEGORIES) urls.push(SITE_URL + landingPath("", c));
    for (const t of PLACES) urls.push(SITE_URL + landingPath(t, ""));
  }
  try {
    const filter = publicBase(pb) + (since ? " && " + pb.filter("updated >= {:s}", { s: pbDate(since) }) : "");
    const ls = await pb.collection("listings").getList(1, 1000, { filter, fields: "id", sort: "-updated", skipTotal: true });
    for (const l of ls.items) urls.push(`${SITE_URL}/listing/${l.id}`);
    const pf = "published = true" + (since ? " && " + pb.filter("updated >= {:s}", { s: pbDate(since) }) : "");
    const ps = await pb.collection("posts").getList(1, 200, { filter: pf, fields: "slug", skipTotal: true });
    for (const p of ps.items) urls.push(`${SITE_URL}/blog/${p.slug}`);
  } catch (e) { console.log("[indexnow] list failed", e && e.message); }
  last = Date.now();
  await submit([...new Set(urls)]);
}
