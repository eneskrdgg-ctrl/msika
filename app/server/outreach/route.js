// POST /server/outreach { to, name, subject, text }  — sends ONE personal partnership email
// (influencers, shop owners) from the site's own mailbox. Superuser token only: it is driven
// by the daily marketing task, never by members. Plain, personal format; no bulk sending.
import "server-only";
import nodemailer from "nodemailer";
import PocketBase from "pocketbase";
import { SITE_URL } from "@/lib/labels";
import { mailConfigured } from "@/lib/server/mailer";
import { signatureHtml, signatureText } from "@/lib/server/signature";

export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i;
const DAILY_CAP = 5;
const sent = new Map(); // day -> count (per server process; the task itself also caps)

async function isSuperuser(req) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return false;
  const pb = new PocketBase((process.env.PB_URL || SITE_URL).replace(/\/$/, ""));
  pb.authStore.save(token, null);
  try { return !!(await pb.collection("_superusers").authRefresh()).record; } catch { return false; }
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export async function POST(req) {
  if (!(await isSuperuser(req))) return Response.json({ error: "not_allowed" }, { status: 403 });
  if (!mailConfigured()) return Response.json({ error: "mail_off" }, { status: 503 });
  let b = {};
  try { b = await req.json(); } catch {}
  const to = String(b.to || "").trim();
  const subject = String(b.subject || "").trim().slice(0, 120);
  const text = String(b.text || "").trim().slice(0, 4000);
  if (!EMAIL.test(to) || !subject || text.length < 40) return Response.json({ error: "bad_request" }, { status: 400 });
  const day = new Date().toISOString().slice(0, 10);
  if ((sent.get(day) || 0) >= DAILY_CAP) return Response.json({ error: "daily_cap" }, { status: 429 });

  const port = Number(process.env.SMTP_PORT || 465);
  const t = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  const sender = process.env.SMTP_USER;
  // The signature replaces a plain "Enes, Msika / getmsika.com" sign-off at the end of the text.
  const body = text.replace(/\n+(Enes,? (from )?Msika|Enes Karadag)[^\n]*(\n+(https?:\/\/)?getmsika\.com\S*)?\s*$/i, "").trim();
  const signed = body !== text;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:22px;color:#17201B">${body
    .split(/\n{2,}/).map((p) => `<p style="margin:0 0 12px">${esc(p).replace(/\n/g, "<br>")}</p>`).join("")}${signatureHtml({ personal: true, greeting: !signed && !/\n(thank you|thanks|best|regards|kind regards)[,!.]?\s*$/i.test(body) })}</div>`;
  const plain = body + "\n\n" + signatureText({ personal: true });
  const info = await t.sendMail({
    from: `Enes from Msika <${sender}>`, replyTo: sender, to, subject, text: plain, html,
    headers: { "List-Unsubscribe": `<mailto:${sender}?subject=no%20thanks>` },
  });
  sent.set(day, (sent.get(day) || 0) + 1);
  return Response.json({ ok: true, id: info.messageId || null });
}
