// Finds phone numbers, emails and WhatsApp links in free text so visitors who
// haven't joined can't read a seller's contact details from a public description.
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const LINK = /(?:https?:\/\/)?(?:wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com|t\.me)\/\S*/gi;
const PHONE = /\+?\d[\d\s().\-\/]{5,}\d/g;
// Zambian numbers: 0977…, 977…, 260977…, +260 …; long runs of other digits (sizes, prices) stay.
function looksLikePhone(m) {
  const d = m.replace(/\D/g, "");
  if (d.length < 9 || d.length > 14) return false;
  return /^(0|260|00260|[79])/.test(d) || m.trim().startsWith("+");
}

export const HIDDEN = "[contact hidden — join free to see]";

export function maskContacts(text) {
  let hidden = false;
  const hide = () => { hidden = true; return HIDDEN; };
  const out = String(text || "")
    .replace(LINK, hide)
    .replace(EMAIL, hide)
    .replace(PHONE, (m) => (looksLikePhone(m) ? hide() : m));
  return { text: out, hidden };
}

export function hasContact(text) {
  return maskContacts(text).hidden;
}
