// Msika outreach queue (influencers, pages, groups, shops).
// Emails go out one at a time through POST /server/outreach (the site's own mailbox),
// signed in as the PocketBase superuser from the local credentials file. Facebook /
// Instagram messages are NOT automated (Meta forbids messaging people who haven't
// written first): they are printed for the owner to send by hand.
// Run with: NODE_USE_ENV_PROXY=1 node marketing/outreach.mjs <command>
//   status                     counts per status
//   next [n]                   the next n open targets (default 10), as JSON
//   set <id> <field> <value>   update a field (email, status, note, ...)
//   send <id>                  email the target (needs .email, .subject, .text); marks it "emailed"
import fs from "fs";
import path from "path";

const SITE = "https://getmsika.com";
const CREDS = process.env.MSIKA_PB_CREDS || "/root/.hostinger/getmsika.com/.pocketbase/credentials.json";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const FILE = path.join(DIR, "outreach.json");
const MAX_EMAILS_PER_DAY = 3;

const load = () => JSON.parse(fs.readFileSync(FILE, "utf8"));
const save = (d) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2) + "\n");
const today = () => new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10); // Africa/Lusaka

async function superToken() {
  const c = JSON.parse(fs.readFileSync(CREDS, "utf8"));
  const r = await fetch(`${SITE}/api/collections/_superusers/auth-with-password`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ identity: c.superuser_email, password: c.superuser_password }),
  });
  const j = await r.json();
  if (!r.ok || !j.token) throw new Error("superuser sign-in failed: " + r.status);
  return j.token;
}

const [cmd, a, b, ...rest] = process.argv.slice(2);
const d = load();
const find = (id) => { const t = d.targets.find((x) => x.id === id); if (!t) throw new Error("no target " + id); return t; };

if (cmd === "status") {
  const c = {};
  for (const t of d.targets) c[t.status] = (c[t.status] || 0) + 1;
  const sentToday = d.targets.filter((t) => t.emailedAt === today()).length;
  console.log(JSON.stringify({ total: d.targets.length, byStatus: c, emailedToday: sentToday }, null, 2));
} else if (cmd === "next") {
  const open = d.targets.filter((t) => ["todo", "ready"].includes(t.status)).slice(0, Number(a) || 10);
  console.log(JSON.stringify(open, null, 2));
} else if (cmd === "set") {
  const t = find(a);
  t[b] = rest.join(" ");
  save(d);
  console.log("ok", a, b);
} else if (cmd === "send") {
  const t = find(a);
  if (t.status === "emailed" || t.status === "replied" || t.status === "declined") throw new Error("already contacted: " + t.status);
  if (!t.email || !t.subject || !t.text) throw new Error("needs email, subject and text");
  const n = d.targets.filter((x) => x.emailedAt === today()).length;
  if (n >= MAX_EMAILS_PER_DAY) throw new Error(`daily limit reached (${n})`);
  const r = await fetch(`${SITE}/server/outreach`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer " + (await superToken()) },
    body: JSON.stringify({ to: t.email, subject: t.subject, text: t.text }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("send failed " + r.status + " " + JSON.stringify(j));
  t.status = "emailed";
  t.emailedAt = today();
  save(d);
  console.log("sent", a, "→", t.email);
} else {
  console.log("commands: status | next [n] | set <id> <field> <value> | send <id>");
}
