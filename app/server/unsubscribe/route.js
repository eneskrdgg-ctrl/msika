// One-click unsubscribe for Msika's message and saved-search emails.
// GET shows a confirm button (so link scanners can't unsubscribe anyone);
// POST (from that button, or from Gmail's own "Unsubscribe" via List-Unsubscribe-Post) turns emails off.
import { getAdmin } from "@/lib/server/admin";
import { unsubOk } from "@/lib/server/mailer";
import { SITE_URL } from "@/lib/labels";

export const dynamic = "force-dynamic";
const ID = /^[a-z0-9]{15}$/;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function page(title, body) {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} · Msika</title>
<style>body{margin:0;font-family:Arial,Helvetica,sans-serif;background:#F4F6F2;color:#17201B}main{max-width:440px;margin:48px auto;padding:24px;background:#fff;border:1px solid #D6DED6;border-radius:16px}h1{font-size:20px;margin:0 0 12px}p{line-height:22px}button,a.b{display:inline-block;background:#0D6B3F;color:#fff;border:0;border-radius:999px;padding:12px 24px;font-weight:bold;font-size:15px;text-decoration:none;cursor:pointer}</style></head>
<body><main><h1>${esc(title)}</h1>${body}</main></body></html>`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

export async function GET(req) {
  const u = new URL(req.url);
  const id = u.searchParams.get("u") || "", t = u.searchParams.get("t") || "";
  if (!ID.test(id) || !unsubOk(id, t)) return page("Link not valid", `<p>This link is broken or out of date. You can turn emails off in <a href="${SITE_URL}/account/profile">your profile</a>.</p>`);
  return page("Turn off Msika emails?", `<p>You'll stop getting emails about new messages and saved-search alerts. You can turn them back on any time in your profile.</p>
<form method="post" action="/server/unsubscribe?u=${esc(id)}&amp;t=${esc(t)}"><button type="submit">Turn emails off</button></form>`);
}

export async function POST(req) {
  const u = new URL(req.url);
  const id = u.searchParams.get("u") || "", t = u.searchParams.get("t") || "";
  if (!ID.test(id) || !unsubOk(id, t)) return page("Link not valid", `<p>You can turn emails off in <a href="${SITE_URL}/account/profile">your profile</a>.</p>`);
  const admin = await getAdmin().catch(() => null);
  try {
    if (!admin) throw new Error("admin_off");
    await admin.collection("users").update(id, { email_off: true });
  } catch (e) {
    console.error("unsubscribe failed", e && e.message);
    return page("Something went wrong", `<p>Please try again, or turn emails off in <a href="${SITE_URL}/account/profile">your profile</a>.</p>`);
  }
  return page("Emails turned off", `<p>You won't get message or alert emails from Msika any more. Changed your mind? Turn them back on in your profile.</p><p><a class="b" href="${SITE_URL}/account/profile">Open my profile</a></p>`);
}
