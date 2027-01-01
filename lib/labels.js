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
  ["property", "Houses & Land"],
  ["livestock", "Animals & Livestock"],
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
/** A seller can leave the price out ("ask for price"): not free and no amount. */
export function noPrice(l) {
  return !l.is_free && !(Number(l.price) > 0);
}
export function priceText(l) {
  if (l.is_free) return "Free";
  if (noPrice(l)) return "Ask for price";
  return kwacha(l.price) + (["house_rent", "flat_rent", "room_rent"].includes(l.subcategory) ? " /mo" : "");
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

/** Phone → digits with country code (260XXXXXXXXX), or null. Numbers without "+" are taken as Zambian. */
export function normalisePhone(phone) {
  const raw = String(phone || "").trim();
  let d = raw.replace(/\D/g, "");
  if (!d) return null;
  const intl = raw.startsWith("+") || d.startsWith("00");
  if (d.startsWith("00")) d = d.slice(2);
  else if (!intl) {
    if (d.startsWith("0")) d = "260" + d.slice(1);
    if (d.length === 9) d = "260" + d;
  }
  if (d.length < (intl ? 8 : 11) || d.length > 15) return null;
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

/* ---------- listing lifetime ---------- */
export const LISTING_DAYS = 60;
/** Private sellers can have this many live listings at once; shops have no limit. */
export const PRIVATE_LIMIT = 10;
export const RENEW_AFTER_HOURS = 24;
/** PocketBase date string ("YYYY-MM-DD HH:MM:SS.sssZ"). */
export function pbDate(d = new Date()) {
  return new Date(d).toISOString().replace("T", " ");
}
export function cutoffDate() {
  return pbDate(Date.now() - LISTING_DAYS * 86400000);
}
export function parseDate(s) {
  const t = new Date(String(s || "").replace(" ", "T")).getTime();
  return isNaN(t) ? 0 : t;
}
export function daysLeft(l) {
  if (l && l.stock) return 9999; // shop stock stays up while the shop has it
  const base = parseDate(l.refreshed_at) || parseDate(l.created);
  return Math.ceil((base + LISTING_DAYS * 86400000 - Date.now()) / 86400000);
}

/* ---------- category-specific details ---------- */
// type: text | number | select. filter: shown as a browse filter for that category.
export const ATTRS = {
  vehicles: [
    { key: "make", label: "Make", type: "select", options: ["Toyota", "Nissan", "Honda", "Mazda", "Mitsubishi", "Subaru", "Suzuki", "Isuzu", "Ford", "Volkswagen", "Mercedes-Benz", "BMW", "Audi", "Land Rover", "Lexus", "Hyundai", "Kia", "Peugeot", "Renault", "Chevrolet", "Jeep", "Volvo", "Tata", "Mahindra", "Hino", "Scania", "MAN", "Other"], filter: true },
    { key: "model", label: "Model", type: "text", placeholder: "e.g. Corolla" },
    { key: "year", label: "Year", type: "number", min: 1950, max: 2030, filter: "range" },
    { key: "mileage", label: "Mileage (km)", type: "number", min: 0, max: 2000000 },
    { key: "transmission", label: "Gearbox", type: "select", options: ["Manual", "Automatic"], filter: true },
    { key: "fuel", label: "Fuel", type: "select", options: ["Petrol", "Diesel", "Hybrid", "Electric"], filter: true },
  ],
  vehicle_parts: [
    { key: "fits", label: "Fits (make / model)", type: "text", placeholder: "e.g. Toyota Hilux 2015" },
  ],
  bikes: [
    { key: "kind", label: "Type", type: "select", options: ["Bicycle", "Motorbike", "Scooter", "Kids bike"], filter: true },
    { key: "make", label: "Make", type: "select", options: ["Honda", "Yamaha", "Suzuki", "Bajaj", "TVS", "Haojue", "Kawasaki", "KTM", "Raleigh", "Giant", "Trek", "Other"], filter: true },
  ],
  phones: [
    { key: "brand", label: "Brand", type: "select", options: ["Samsung", "Apple", "Tecno", "Itel", "Infinix", "Huawei", "Xiaomi", "Nokia", "Oppo", "Oraimo", "Mango", "Other"], filter: true },
    { key: "model", label: "Model", type: "text", placeholder: "e.g. Galaxy A14" },
    { key: "storage", label: "Storage", type: "select", options: ["16GB", "32GB", "64GB", "128GB", "256GB", "512GB+"], filter: true },
    { key: "colour", label: "Colour", type: "text" },
  ],
  computers: [
    { key: "brand", label: "Brand", type: "select", options: ["HP", "Dell", "Lenovo", "Apple", "Acer", "Asus", "Other"], filter: true },
    { key: "ram", label: "RAM", type: "select", options: ["2GB", "4GB", "8GB", "16GB", "32GB+"], filter: true },
    { key: "storage", label: "Storage", type: "text", placeholder: "e.g. 256GB SSD" },
  ],
  electronics: [
    { key: "brand", label: "Brand", type: "select", options: ["Hisense", "Samsung", "LG", "Sony", "TCL", "Skyworth", "Philips", "Panasonic", "JBL", "Canon", "Nikon", "Other"], filter: true },
    { key: "screen", label: "Screen size (inches)", type: "number", min: 1, max: 120 },
  ],
  appliances: [{ key: "brand", label: "Brand", type: "select", options: ["Defy", "Hisense", "Samsung", "LG", "Kelvinator", "Bosch", "Whirlpool", "Russell Hobbs", "Kenwood", "Midea", "Other"], filter: true }],
  furniture: [
    { key: "material", label: "Material", type: "select", options: ["Wood", "Metal", "Fabric", "Leather", "Plastic", "Glass", "Other"], filter: true },
  ],
  fashion: [
    { key: "for", label: "For", type: "select", options: ["Women", "Men", "Girls", "Boys", "Unisex"], filter: true },
    { key: "size", label: "Size", type: "text", placeholder: "e.g. M, 42, UK 8" },
  ],
  kids: [{ key: "age", label: "Age range", type: "text", placeholder: "e.g. 0–2 years" }],
  farming: [{ key: "kind", label: "Type", type: "select", options: ["Seeds", "Fertiliser", "Tools", "Equipment", "Livestock feed", "Other"], filter: true }],
  books: [{ key: "grade", label: "Grade / level", type: "text", placeholder: "e.g. Grade 7" }],
  property: [
    { key: "bedrooms", label: "Bedrooms", type: "select", options: ["Studio", "1", "2", "3", "4", "5+"], filter: true },
    { key: "bathrooms", label: "Bathrooms", type: "select", options: ["1", "2", "3", "4+"] },
    { key: "size", label: "Size (m²)", type: "number", min: 1, max: 1000000 },
    { key: "furnished", label: "Furnished", type: "select", options: ["Furnished", "Unfurnished", "Part furnished"], filter: true },
  ],
  livestock: [{ key: "quantity", label: "How many", type: "number", min: 1, max: 100000 }],
};

/** Some subcategories need their own detail fields instead of the category's. */
export const SUB_ATTRS = {
  car_accessories: [
    { key: "brand", label: "Brand", type: "select", options: ["Mango", "Oraimo", "MGX", "Pioneer", "JBL", "Sony", "Kenwood", "Samsung", "Other"], filter: true },
    { key: "kind", label: "Type", type: "select", options: ["Car charger", "MP3 / FM transmitter", "Car radio & stereo", "Speakers & subwoofers", "Phone holder", "Dash camera", "Seat covers & mats", "Lights & LED", "Other"], filter: true },
    { key: "model", label: "Model", type: "text", placeholder: "e.g. MG-CAR15" },
  ],
};
export function attrsFor(category, sub) {
  return (sub && SUB_ATTRS[sub]) || ATTRS[category] || [];
}
/** The brand/make list a type can be browsed by (category picker's third step), if any. */
export function brandDef(category, sub) {
  return attrsFor(category, sub).find((d) => (d.key === "brand" || d.key === "make") && d.type === "select" && d.filter) || null;
}

export function cleanAttrs(category, raw, sub) {
  const defs = attrsFor(category, sub);
  const out = {};
  for (const d of defs) {
    let v = raw && raw[d.key];
    if (v == null || v === "") continue;
    if (d.type === "number") {
      v = Number(String(v).replace(/[,\s]/g, ""));
      if (!isFinite(v) || v < (d.min ?? -Infinity) || v > (d.max ?? Infinity)) continue;
      v = Math.round(v);
    } else if (d.type === "select") {
      if (!d.options.includes(v)) continue;
    } else {
      v = String(v).trim().slice(0, 60);
      if (!v) continue;
    }
    out[d.key] = v;
  }
  return out;
}

/* ---------- map ---------- */
export const TOWN_COORDS = {
  lusaka: [-15.4167, 28.2833], kitwe: [-12.8024, 28.2132], ndola: [-12.9587, 28.6366], livingstone: [-17.8419, 25.8543],
  kabwe: [-14.4469, 28.4464], chingola: [-12.529, 27.8536], mufulira: [-12.5498, 28.2407], luanshya: [-13.1367, 28.4166],
  kalulushi: [-12.8418, 28.0948], chililabombwe: [-12.3667, 27.8333], kafue: [-15.7691, 28.1814], mazabuka: [-15.856, 27.748],
  choma: [-16.8065, 26.9531], chipata: [-13.6333, 32.65], kasama: [-10.2129, 31.1808], mansa: [-11.1998, 28.8943],
  solwezi: [-12.1688, 26.3894], mongu: [-15.2484, 23.1274], kapiri_mposhi: [-13.9711, 28.6694], chinsali: [-10.5414, 32.0816],
  other: [-13.1339, 27.8493],
};
export function listingPoint(l) {
  if (typeof l.lat === "number" && typeof l.lng === "number" && (l.lat || l.lng)) return [l.lat, l.lng];
  return TOWN_COORDS[l.town] || TOWN_COORDS.other;
}
export function kmBetween(a, b) {
  const R = 6371, r = (x) => (x * Math.PI) / 180;
  const dLat = r(b[0] - a[0]), dLng = r(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/* ---------- video ---------- */
export function youtubeId(url) {
  const m = String(url || "").match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

/* ---------- subcategories ---------- */
export const SUBCATS = {
  phones: [["mobile_phones", "Mobile phones"], ["tablets", "Tablets"], ["smart_watches", "Smart watches"], ["chargers_cables", "Chargers & cables"], ["cases_covers", "Cases & covers"], ["screen_protectors", "Screen protectors"], ["earphones", "Earphones & headsets"], ["power_banks", "Power banks"], ["memory_cards", "Memory cards & SIM tools"], ["phone_parts", "Phone parts & batteries"], ["phone_accessories", "Other phone accessories"]],
  electronics: [["tvs", "TVs"], ["audio", "Audio & speakers"], ["solar_power", "Solar & power (panels, inverters, batteries)"], ["cameras", "Cameras"], ["gaming", "Gaming consoles"], ["other_electronics", "Other electronics"]],
  computers: [["laptops", "Laptops"], ["desktops", "Desktops"], ["printers", "Printers & scanners"], ["computer_parts", "Accessories & parts"]],
  vehicles: [["cars", "Cars"], ["suvs", "SUVs & 4x4"], ["pickups", "Pickups & vans"], ["minibuses", "Minibuses & buses"], ["trucks", "Trucks & trailers"], ["tractors", "Tractors & farm vehicles"]],
  vehicle_parts: [["engine_parts", "Engine & gearbox"], ["tyres", "Tyres & rims"], ["body_parts", "Body parts & lights"], ["car_batteries", "Batteries"], ["car_accessories", "Accessories & audio"]],
  bikes: [["bicycles", "Bicycles"], ["motorbikes", "Motorbikes"], ["scooters", "Scooters"], ["bike_parts", "Parts & helmets"]],
  furniture: [["sofas", "Sofas & chairs"], ["beds", "Beds & mattresses"], ["tables", "Tables & dining"], ["storage", "Wardrobes & storage"], ["decor", "Home décor & lighting"], ["garden_furniture", "Garden & outdoor"]],
  appliances: [["fridges", "Fridges & freezers"], ["stoves", "Stoves & ovens"], ["microwaves", "Microwaves"], ["washing", "Washing machines"], ["small_kitchen", "Small kitchen appliances"], ["fans_heaters", "Fans, heaters & air-con"]],
  fashion: [["womens", "Women's clothing"], ["mens", "Men's clothing"], ["shoes", "Shoes"], ["bags", "Bags"], ["jewellery", "Jewellery & watches"], ["chitenge", "Chitenge & fabric"]],
  kids: [["baby_gear", "Baby gear & prams"], ["toys", "Toys"], ["kids_clothing", "Kids clothing"], ["uniforms", "School uniforms"]],
  sports: [["fitness", "Gym & fitness"], ["football", "Football & team sports"], ["camping", "Camping & outdoors"], ["other_sports", "Other sports"]],
  building_tools: [["materials", "Building materials"], ["power_tools", "Power tools"], ["hand_tools", "Hand tools"], ["plumbing_electrical", "Plumbing & electrical"], ["doors_windows", "Doors & windows"]],
  farming: [["seeds", "Seeds & seedlings"], ["fertiliser", "Fertiliser & chemicals"], ["farm_equipment", "Farm equipment"], ["irrigation", "Irrigation & pumps"], ["produce", "Fresh produce"]],
  books: [["textbooks", "Textbooks"], ["novels", "Novels & other books"], ["stationery", "Stationery"]],
  music_games: [["instruments", "Musical instruments"], ["video_games", "Video games"], ["board_games", "Board games & puzzles"]],
  property: [["house_rent", "House for rent"], ["house_sale", "House for sale"], ["flat_rent", "Flat / apartment for rent"], ["room_rent", "Room / boarding house"], ["land", "Land & plots"], ["commercial", "Shops & offices"]],
  livestock: [["poultry", "Chickens & poultry"], ["goats_sheep", "Goats & sheep"], ["cattle", "Cattle"], ["pigs", "Pigs"], ["pets", "Pets"], ["animal_feed", "Animal feed & supplies"]],
};
export const SUBCAT_LABEL = Object.fromEntries(Object.values(SUBCATS).flat());
export const SUBCAT_PARENT = Object.fromEntries(Object.entries(SUBCATS).flatMap(([c, l]) => l.map(([v]) => [v, c])));
export const ALL_SUBCATS = Object.values(SUBCATS).flat().map(([v]) => v);
/** Rentals show a monthly price. */
export const MONTHLY_SUBCATS = new Set(["house_rent", "flat_rent", "room_rent"]);
export function priceSuffix(l) {
  return !l.is_free && MONTHLY_SUBCATS.has(l.subcategory) ? " / month" : "";
}

/* ---------- password rules (sign-up and reset) ---------- */
export const PASSWORD_RULES = [
  ["len", "At least 8 characters", (p) => p.length >= 8],
  ["upper", "At least 1 capital letter (A–Z)", (p) => /\p{Lu}/u.test(p)],
  ["digit", "At least 1 number (0–9)", (p) => /\d/.test(p)],
];
/** The rules a password doesn't meet yet (empty array = OK). */
export const passwordMissing = (p) => PASSWORD_RULES.filter(([, , ok]) => !ok(String(p || "")));
export const PASSWORD_HINT = "Your password needs at least 8 characters, 1 capital letter and 1 number.";
