export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://getmsika.com").replace(/\/$/, "");

export const CATEGORIES = [
  ["phones", "Phones & Tablets"],
  ["electronics", "TV & Electronics"],
  ["computers", "Laptops & Computers"],
  ["vehicles", "Cars & Vehicles"],
  ["vehicle_parts", "Car Parts"],
  ["bikes", "Bikes & Motorbikes"],
  ["furniture", "Furniture & Home"],
  ["appliances", "Kitchen & Appliances"],
  ["fashion", "Clothes & Shoes"],
  ["kids", "Baby & Kids"],
  ["sports", "Sports & Outdoors"],
  ["building_tools", "Building & Tools"],
  ["farming", "Farming & Garden"],
  ["books", "Books & School"],
  ["music_games", "Music & Games"],
  ["other", "Everything else"],
];
export const CATEGORY_LABEL = Object.fromEntries(CATEGORIES);

const TOWN_VALUES = ["lusaka", "kitwe", "ndola", "livingstone", "kabwe", "chingola", "mufulira", "luanshya", "kalulushi", "chililabombwe", "kafue", "mazabuka", "choma", "chipata", "kasama", "mansa", "solwezi", "mongu", "kapiri_mposhi", "chinsali", "other"];
export const TOWNS = TOWN_VALUES.map((v) => [v, v === "other" ? "Other town" : v.split("_").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")]);
export const TOWN_LABEL = Object.fromEntries(TOWNS);

export const CONDITIONS = [
  ["new", "Brand new"],
  ["like_new", "Like new"],
  ["good", "Good"],
  ["fair", "Fair"],
  ["for_parts", "For parts / not working"],
];
export const CONDITION_LABEL = Object.fromEntries(CONDITIONS);

export const REPORT_REASONS = [
  ["scam", "Looks like a scam"],
  ["prohibited", "Item not allowed"],
  ["wrong_category", "Wrong category"],
  ["already_sold", "Already sold"],
  ["offensive", "Offensive content"],
  ["other", "Something else"],
];

export const CONTACT_TOPICS = [
  ["general", "General question"],
  ["account", "My account"],
  ["listing", "A listing"],
  ["safety", "Safety concern"],
  ["partnership", "Business / partnership"],
];

export function kwacha(n) {
  return "K " + Math.round(Number(n) || 0).toLocaleString("en-US");
}
export function priceText(l) {
  return l.is_free ? "Free" : kwacha(l.price);
}

export function ago(dateStr) {
  const t = new Date(String(dateStr).replace(" ", "T")).getTime();
  if (!t) return "";
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return "Just now";
  const m = Math.floor(s / 60);
  if (m < 60) return m + " min ago";
  const h = Math.floor(m / 60);
  if (h < 24) return h + " h ago";
  const d = Math.floor(h / 24);
  if (d === 1) return "Yesterday";
  if (d < 30) return d + " days ago";
  return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function memberSince(dateStr) {
  const t = new Date(String(dateStr).replace(" ", "T"));
  if (isNaN(t)) return "";
  return t.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

/** Zambian number → digits with country code (260XXXXXXXXX), or null. */
export function normalisePhone(phone) {
  let d = String(phone || "").replace(/\D/g, "");
  if (!d) return null;
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = "260" + d.slice(1);
  if (d.length === 9) d = "260" + d;
  if (d.length < 11 || d.length > 15) return null;
  return d;
}
export function prettyPhone(phone) {
  const d = normalisePhone(phone);
  if (!d) return String(phone || "");
  if (d.startsWith("260") && d.length === 12) return "+260 " + d.slice(3, 5) + " " + d.slice(5, 8) + " " + d.slice(8);
  return "+" + d;
}
export function waLink(phone, text) {
  const d = normalisePhone(phone);
  if (!d) return null;
  return "https://wa.me/" + d + (text ? "?text=" + encodeURIComponent(text) : "");
}
export function telLink(phone) {
  const d = normalisePhone(phone);
  return d ? "tel:+" + d : null;
}
export function firstName(name) {
  return String(name || "").trim().split(/\s+/)[0] || "";
}
