// Email signature used on every email the site sends (same layout as the owner's mail signature).
// Images live in public/mail so every email client can load them.
import { SITE_URL } from "../labels";

const SITE = (SITE_URL || "https://getmsika.com").replace(/\/$/, "");
export const SIG_MARK = "<!--msika-sig-->";

/** personal: signed by the founder (partnership emails); otherwise signed by the team. */
export function signatureHtml({ personal = false, greeting = true } = {}) {
  const grey = "color:#7A857E;text-decoration:none";
  const icon = (href, img, alt) =>
    `<a href="${href}" style="text-decoration:none"><img src="${SITE}/mail/${img}.png" width="28" height="28" alt="${alt}" style="border:0;display:inline-block;vertical-align:middle"></a>`;
  return `${SIG_MARK}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;color:#17201B;border-collapse:collapse;margin-top:16px">
${greeting ? `<tr><td style="font-size:15px;line-height:22px;padding-bottom:6px">Kind regards,</td></tr>` : ""}
<tr><td style="font-size:15px;line-height:20px;font-weight:bold">${personal ? "Enes Karadag" : "The Msika team"}</td></tr>
${personal ? `<tr><td style="font-size:14px;line-height:22px;color:#7A857E">Founder</td></tr>` : ""}
<tr><td style="font-size:14px;line-height:22px;padding-top:4px"><a href="mailto:info@getmsika.com" style="${grey}">info@getmsika.com</a></td></tr>
<tr><td style="font-size:14px;line-height:22px"><a href="${SITE}" style="${grey}">getmsika.com</a></td></tr>
<tr><td style="padding-top:8px">${icon("https://www.facebook.com/1462920000241341", "facebook", "Facebook")}&nbsp;${icon("https://www.instagram.com/getmsika", "instagram", "Instagram")}&nbsp;${icon(SITE, "web", "getmsika.com")}</td></tr>
<tr><td style="padding-top:18px"><a href="${SITE}" style="text-decoration:none"><img src="${SITE}/mail/logo.png" width="190" height="57" alt="Msika - Buy &amp; sell in Zambia" style="border:0;display:block"></a></td></tr>
<tr><td style="padding-top:14px;font-size:13px;line-height:20px;color:#7A857E">We care about your privacy. You can read our Privacy Policy on our <a href="${SITE}/privacy" style="color:#1A56C9;text-decoration:none">website</a>.</td></tr>
</table>`;
}

export function signatureText({ personal = false } = {}) {
  return ["Kind regards,", personal ? "Enes Karadag, Founder" : "The Msika team", "info@getmsika.com", "getmsika.com",
    "Facebook: facebook.com/1462920000241341 | Instagram: instagram.com/getmsika"].join("\n");
}

/** PocketBase template body with its closing "Thanks, The Msika team" replaced by the signature. */
export function withSignature(body) {
  let b = String(body || "");
  const i = b.indexOf(SIG_MARK);
  if (i >= 0) b = b.slice(0, i);
  b = b.replace(/<p>\s*Thanks,\s*<br\s*\/?>[\s\S]*?<\/p>\s*$/i, "").trimEnd();
  return b + "\n" + signatureHtml();
}
