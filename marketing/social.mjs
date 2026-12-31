// Msika social posting (Facebook Page + Instagram) through the Graph API.
// The Page token is injected by the session's network proxy; nothing secret lives here.
// Run with: NODE_USE_ENV_PROXY=1 node marketing/social.mjs <command>
//   upload <slidesDir>        upload every post's slides as unpublished Page photos → marketing/queue.json
//   fb-now <key>              publish a Facebook post now
//   fb-schedule <key> <iso>   schedule a Facebook post
//   ig-now <key>              publish an Instagram carousel now
//   ig-today                  publish the Instagram post queued for today (Africa/Lusaka), once
//   fb-video-schedule <key> <iso>  schedule a Facebook video post (posts.json entry with .video, served from getmsika.com)
//   fb-delete <key>           delete that key's scheduled Facebook post
//   ig-day <key> <yyyy-mm-dd> queue a post for Instagram on that day
//   ig-at <key> <iso>         queue a post for Instagram at a set time (published by ig-due)
//   ig-due                    publish the earliest Instagram post whose ig-at time has come, once
import fs from "fs";
import path from "path";

const G = "https://graph.facebook.com/v21.0";
const PAGE = "1462920000241341";
const IG = "17841414969966239";
const H = { Authorization: "Bearer proxy-injected" };
const DIR = path.dirname(new URL(import.meta.url).pathname);
const POSTS = JSON.parse(fs.readFileSync(path.join(DIR, "posts.json"), "utf8"));
const QFILE = path.join(DIR, "queue.json");
const queue = () => (fs.existsSync(QFILE) ? JSON.parse(fs.readFileSync(QFILE, "utf8")) : {});
const save = (q) => fs.writeFileSync(QFILE, JSON.stringify(q, null, 2) + "\n");
const post = (key) => { const p = POSTS.find((x) => x.key === key); if (!p) throw new Error("no post " + key); return p; };

async function api(p, opt = {}) {
  const r = await fetch(G + p, { ...opt, headers: { ...H, ...(opt.headers || {}) } });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(p + " → " + JSON.stringify(j.error || j));
  return j;
}
const form = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.append(k, typeof v === "string" ? v : JSON.stringify(v)); return f; };

const fbText = (p) => `${p.text}\n\n👉 Post your free ad: getmsika.com/start?ref=facebook\n\n${p.tags}`;
const igText = (p) => `${p.text}\n\n👉 Link in bio: getmsika.com\n\n${p.tags}`;

const SITE = "https://getmsika.com";
const [cmd, a, b] = process.argv.slice(2);
const q = queue();

if (cmd === "upload") {
  for (const p of POSTS) {
    if (q[p.key]?.photos?.length) continue;
    const files = fs.readdirSync(path.join(a, p.key)).filter((f) => f.endsWith(".jpg")).sort();
    const ids = [];
    for (const f of files) {
      const fd = new FormData();
      fd.append("published", "false");
      fd.append("temporary", "true");
      fd.append("source", new Blob([fs.readFileSync(path.join(a, p.key, f))], { type: "image/jpeg" }), f);
      ids.push((await api(`/${PAGE}/photos`, { method: "POST", body: fd })).id);
    }
    q[p.key] = { ...(q[p.key] || {}), photos: ids };
    save(q);
    console.log("uploaded", p.key, ids.length);
  }
} else if (cmd === "fb-now" || cmd === "fb-schedule") {
  const p = post(a);
  const body = { message: fbText(p), attached_media: q[a].photos.map((id) => ({ media_fbid: id })) };
  if (cmd === "fb-schedule") { body.published = "false"; body.scheduled_publish_time = String(Math.floor(Date.parse(b) / 1000)); }
  const r = await api(`/${PAGE}/feed`, { method: "POST", body: form(body) });
  q[a].fb = { id: r.id, at: b || new Date().toISOString() };
  save(q);
  console.log(cmd, a, r.id);
} else if (cmd === "fb-video-schedule" || cmd === "fb-video-now") {
  const p = post(a);
  const body = { file_url: `${SITE}/${p.video}`, description: fbText(p) };
  if (cmd === "fb-video-schedule") { body.published = "false"; body.scheduled_publish_time = String(Math.floor(Date.parse(b) / 1000)); }
  const r = await api(`/${PAGE}/videos`, { method: "POST", body: form(body) });
  q[a] = { ...(q[a] || {}), fb: { id: r.id, at: b || new Date().toISOString(), video: true } };
  save(q);
  console.log("fb video scheduled", a, r.id);
} else if (cmd === "fb-delete") {
  const id = q[a]?.fb?.id;
  if (!id) throw new Error("no fb post for " + a);
  await api(`/${id}`, { method: "DELETE" });
  q[a].fb = { ...q[a].fb, deleted: new Date().toISOString() };
  delete q[a].igDay;
  save(q);
  console.log("deleted", a, id);
} else if (cmd === "ig-day") {
  q[a] = { ...(q[a] || {}), igDay: b };
  save(q);
  console.log("ig day", a, b);
} else if (cmd === "ig-at") {
  q[a] = { ...(q[a] || {}), igAt: b };
  save(q);
  console.log("ig at", a, b);
} else if (cmd === "ig-now" || cmd === "ig-today" || cmd === "ig-due") {
  let key = a;
  if (cmd === "ig-due") {
    const now = Date.now();
    key = Object.keys(q).filter((k) => q[k].igAt && !q[k].ig && Date.parse(q[k].igAt) <= now + 5 * 60e3 && Date.parse(q[k].igAt) > now - 6 * 3600e3)
      .sort((x, y) => Date.parse(q[x].igAt) - Date.parse(q[y].igAt))[0];
    if (!key) { console.log("nothing due for Instagram"); process.exit(0); }
  }
  if (cmd === "ig-today") {
    const today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10); // Africa/Lusaka (UTC+2)
    key = Object.keys(q).find((k) => q[k].igDay === today && !q[k].ig);
    if (!key) { console.log("nothing queued for Instagram on", today); process.exit(0); }
  }
  const p = post(key);
  if (p.video) { // Instagram Reel
    const c = await api(`/${IG}/media`, { method: "POST", body: form({ media_type: "REELS", video_url: `${SITE}/${p.video}`, caption: igText(p), share_to_feed: "true" }) });
    for (let i = 0; i < 60; i++) {
      const s = await api(`/${c.id}?fields=status_code,status`);
      if (s.status_code === "FINISHED") break;
      if (s.status_code === "ERROR") throw new Error("reel failed: " + (s.status || ""));
      await new Promise((r) => setTimeout(r, 5000));
    }
    const r = await api(`/${IG}/media_publish`, { method: "POST", body: form({ creation_id: c.id }) });
    q[key].ig = { id: r.id, at: new Date().toISOString() };
    save(q);
    console.log("instagram reel", key, r.id);
    process.exit(0);
  }
  if (q[key].photos.length === 1) { // single photo post
    const img = (await api(`/${q[key].photos[0]}?fields=images`)).images[0].source;
    const c = await api(`/${IG}/media`, { method: "POST", body: form({ image_url: img, caption: igText(p) }) });
    for (let i = 0; i < 20; i++) {
      const s = await api(`/${c.id}?fields=status_code`);
      if (s.status_code === "FINISHED") break;
      if (s.status_code === "ERROR") throw new Error("photo failed");
      await new Promise((r) => setTimeout(r, 3000));
    }
    if (process.env.DRY) { console.log("dry run ok, container", c.id); process.exit(0); }
    const r = await api(`/${IG}/media_publish`, { method: "POST", body: form({ creation_id: c.id }) });
    q[key].ig = { id: r.id, at: new Date().toISOString() };
    save(q);
    console.log("instagram photo", key, r.id);
    process.exit(0);
  }
  const kids = [];
  for (const id of q[key].photos) {
    const img = (await api(`/${id}?fields=images`)).images[0].source;
    kids.push((await api(`/${IG}/media`, { method: "POST", body: form({ image_url: img, is_carousel_item: "true" }) })).id);
  }
  const car = await api(`/${IG}/media`, { method: "POST", body: form({ media_type: "CAROUSEL", children: kids.join(","), caption: igText(p) }) });
  for (let i = 0; i < 20; i++) { // wait until Instagram has processed the carousel
    const s = await api(`/${car.id}?fields=status_code`);
    if (s.status_code === "FINISHED") break;
    if (s.status_code === "ERROR") throw new Error("carousel failed");
    await new Promise((r) => setTimeout(r, 3000));
  }
  const r = await api(`/${IG}/media_publish`, { method: "POST", body: form({ creation_id: car.id }) });
  q[key].ig = { id: r.id, at: new Date().toISOString() };
  save(q);
  console.log("instagram", key, r.id);
} else {
  console.log("commands: upload | fb-now | fb-schedule | ig-now | ig-today");
}
