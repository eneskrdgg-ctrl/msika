import "server-only";
import nodemailer from "nodemailer";
import crypto from "crypto";
import { signatureHtml, signatureText } from "./signature";

let transport = null;
export function mailConfigured() {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}
function getTransport() {
  if (!transport) {
    const port = Number(process.env.SMTP_PORT || 465);
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transport;
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Signed token for one-click unsubscribe links (no login needed). */
export function unsubToken(userId) {
  const key = "msika-unsub:" + (process.env.SMTP_PASS || "");
  return crypto.createHmac("sha256", key).update(String(userId)).digest("base64url").slice(0, 32);
}
export function unsubOk(userId, token) {
  const want = unsubToken(userId);
  return typeof token === "string" && token.length === want.length && crypto.timingSafeEqual(Buffer.from(token), Buffer.from(want));
}

/** Send a short, branded email. Returns false when mail isn't set up. */
export async function sendMail({ to, userId, subject, heading, lines = [], button, footer }) {
  if (!mailConfigured() || !to) return false;
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://getmsika.com").replace(/\/$/, "");
  const unsub = userId ? `${site}/server/unsubscribe?u=${encodeURIComponent(userId)}&t=${unsubToken(userId)}` : `${site}/account/profile`;
  const html = `<!doctype html><html><body style="margin:0;background:#F4F6F2;font-family:Arial,Helvetica,sans-serif;color:#17201B">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F6F2;padding:24px 0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #D6DED6">
<tr><td style="background:#0D6B3F;padding:16px 24px;color:#FFFFFF;font-size:22px;font-weight:bold">Msika</td></tr>
<tr><td style="height:4px;background:linear-gradient(90deg,#0D6B3F 70%,#C8262F 70%,#C8262F 80%,#1B1B1B 80%,#1B1B1B 90%,#E57B1E 90%)"></td></tr>
<tr><td style="padding:24px">
<h1 style="font-size:20px;margin:0 0 12px">${esc(heading || subject)}</h1>
${lines.map((l) => `<p style="font-size:15px;line-height:22px;margin:0 0 12px">${esc(l)}</p>`).join("")}
${button ? `<p style="margin:20px 0"><a href="${esc(button.href)}" style="display:inline-block;background:#0D6B3F;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:bold">${esc(button.label)}</a></p>` : ""}
${signatureHtml()}
<p style="font-size:12px;line-height:18px;color:#5D6B63;margin:24px 0 0">${esc(footer || "You get this email because you have an account on Msika.")} <a href="${esc(unsub)}" style="color:#0D6B3F">Turn these emails off</a>.</p>
</td></tr></table></td></tr></table></body></html>`;
  const text = [heading || subject, "", ...lines, "", button ? `${button.label}: ${button.href}` : "", "", signatureText(), "", `Turn these emails off: ${unsub}`].join("\n");
  const sender = process.env.SMTP_USER;
  const headers = userId ? {
    // Lets Gmail, Yahoo and others show their own "Unsubscribe" button instead of "Report spam".
    "List-Unsubscribe": `<${unsub}>, <mailto:${sender}?subject=unsubscribe>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  } : {};
  await getTransport().sendMail({ from: process.env.SMTP_FROM || `Msika <${sender}>`, replyTo: sender, to, subject, html, text, headers });
  return true;
}
