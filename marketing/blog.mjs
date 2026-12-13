// Publish Msika blog posts to PocketBase (the "posts" collection).
// Run with: NODE_USE_ENV_PROXY=1 node marketing/blog.mjs <command>
//   list                 show published posts (slug, title, date)
//   next                 show the next unused topic from blog-topics.json
//   publish <post.json>  publish {slug,title,excerpt,body}; body is simple HTML (p, h2, ul/ol, li, a, strong, em)
//   done <slug>          mark that topic as used in blog-topics.json
// Signs in as the PocketBase superuser from the Hostinger credentials file; the password is never printed.
import fs from "fs";
import path from "path";

const API = "https://getmsika.com/api";
const CRED = "/root/.hostinger/getmsika.com/.pocketbase/credentials.json";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const TOPICS = path.join(DIR, "blog-topics.json");
const [cmd, a] = process.argv.slice(2);

async function token() {
  if (!fs.existsSync(CRED)) throw new Error("credentials file not found: " + CRED);
  const c = JSON.parse(fs.readFileSync(CRED, "utf8"));
  const r = await fetch(API + "/collections/_superusers/auth-with-password", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ identity: c.superuser_email, password: c.superuser_password }) });
  const j = await r.json();
  if (!j.token) throw new Error("sign-in failed: " + r.status);
  return j.token;
}

if (cmd === "list") {
  const r = await (await fetch(API + "/collections/posts/records?perPage=200&sort=-created&fields=slug,title,created")).json();
  for (const p of r.items) console.log(p.created.slice(0, 10), p.slug, "|", p.title);
} else if (cmd === "next") {
  const t = JSON.parse(fs.readFileSync(TOPICS, "utf8"));
  console.log(JSON.stringify(t.find((x) => !x.done) || null, null, 1));
} else if (cmd === "done") {
  const t = JSON.parse(fs.readFileSync(TOPICS, "utf8"));
  const x = t.find((y) => y.slug === a);
  if (!x) throw new Error("no topic " + a);
  x.done = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(TOPICS, JSON.stringify(t, null, 1) + "\n");
  console.log("done", a);
} else if (cmd === "publish") {
  const p = JSON.parse(fs.readFileSync(a, "utf8"));
  if (!/^[a-z0-9-]{3,120}$/.test(p.slug || "")) throw new Error("bad slug");
  if (!p.title || !p.body) throw new Error("title and body are required");
  if (/<\s*(script|style|iframe|form)/i.test(p.body)) throw new Error("body has tags that are not allowed");
  const t = await token();
  const ex = await (await fetch(API + "/collections/posts/records?filter=" + encodeURIComponent(`slug="${p.slug}"`), { headers: { Authorization: t } })).json();
  if (ex.items && ex.items.length) throw new Error("a post with this slug already exists");
  const r = await fetch(API + "/collections/posts/records", { method: "POST", headers: { Authorization: t, "content-type": "application/json" }, body: JSON.stringify({ slug: p.slug, title: p.title, excerpt: p.excerpt || "", body: p.body, published: true }) });
  if (!r.ok) throw new Error("publish failed: " + r.status + " " + (await r.text()).slice(0, 300));
  console.log("published https://getmsika.com/blog/" + p.slug);
} else {
  console.log("commands: list | next | publish <file> | done <slug>");
}
