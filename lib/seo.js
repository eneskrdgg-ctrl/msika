// Search pages: "<category> for sale in <town>" at /for-sale/<town>/<category>, with clean, readable URLs
// and real local text, so Google can match searches like "phones for sale in Lusaka" or "used cars Zambia".
import { CATEGORIES, CATEGORY_LABEL, TOWNS, TOWN_LABEL, SITE_URL } from "./labels";

/* URL words for each category (what people type), and back. */
const CAT_SLUG = {
  phones: "phones", electronics: "electronics", computers: "laptops", vehicles: "cars", vehicle_parts: "car-parts",
  bikes: "motorbikes-bicycles", furniture: "furniture", appliances: "appliances", fashion: "clothes-shoes", kids: "baby-kids",
  sports: "sports", building_tools: "building-materials-tools", farming: "farming", books: "books", music_games: "music-games",
  property: "houses-land", livestock: "animals-livestock", other: "other",
};
const SLUG_CAT = Object.fromEntries(Object.entries(CAT_SLUG).map(([c, s]) => [s, c]));
export const catSlug = (c) => CAT_SLUG[c];
export const catFromSlug = (s) => SLUG_CAT[s] || null;

/* Towns in URLs use hyphens; "zambia" means the whole country. */
export const PLACES = TOWNS.filter(([v]) => v !== "other").map(([v]) => v);
export const townSlug = (t) => (t ? t.replace(/_/g, "-") : "zambia");
export function townFromSlug(s) {
  if (s === "zambia") return "";
  const t = String(s || "").replace(/-/g, "_");
  return PLACES.includes(t) ? t : null;
}
export const placeLabel = (t) => (t ? TOWN_LABEL[t] : "Zambia");

/** Clean link for a town and/or category. */
export function landingPath(town, cat) {
  return "/for-sale/" + townSlug(town) + (cat ? "/" + catSlug(cat) : "");
}
export const landingUrl = (town, cat) => SITE_URL + landingPath(town, cat);

/* Short, true facts about each town, used in the page text. */
export const TOWN_INFO = {
  lusaka: { province: "Lusaka Province", line: "Zambia's capital and biggest city, from Kabulonga, Woodlands and Chelston to Matero, Chilenje and Kalingalinga" },
  kitwe: { province: "the Copperbelt", line: "the Copperbelt's largest city, from Nkana East and Riverside to Parklands, Chimwemwe and Buchi" },
  ndola: { province: "the Copperbelt", line: "the Copperbelt's provincial capital, from Kansenshi and Northrise to Itawa, Chifubu and Masala" },
  livingstone: { province: "Southern Province", line: "Zambia's tourist capital by Victoria Falls, from Dambwa and Libuyu to Maramba and the town centre" },
  kabwe: { province: "Central Province", line: "the capital of Central Province, from Bwacha and Makandanyama to Mine Township and the town centre" },
  chingola: { province: "the Copperbelt", line: "a Copperbelt mining town, from Nchanga and Chiwempala to Kabundi and the town centre" },
  mufulira: { province: "the Copperbelt", line: "a Copperbelt mining town, from Kantanshi and Kamuchanga to Butondo and the town centre" },
  luanshya: { province: "the Copperbelt", line: "a Copperbelt town, from Roan and Mpatamatu to Mikomfwa and the town centre" },
  kalulushi: { province: "the Copperbelt", line: "a Copperbelt town between Kitwe and Chambishi" },
  chililabombwe: { province: "the Copperbelt", line: "a Copperbelt town near the Kasumbalesa border post" },
  kafue: { province: "Lusaka Province", line: "a growing town south of Lusaka on the Kafue River" },
  mazabuka: { province: "Southern Province", line: "Zambia's sugar town in Southern Province" },
  choma: { province: "Southern Province", line: "the capital of Southern Province, on the road between Lusaka and Livingstone" },
  chipata: { province: "Eastern Province", line: "the capital of Eastern Province, near the Malawi border" },
  kasama: { province: "Northern Province", line: "the capital of Northern Province" },
  mansa: { province: "Luapula Province", line: "the capital of Luapula Province" },
  solwezi: { province: "North-Western Province", line: "the fast-growing capital of North-Western Province" },
  mongu: { province: "Western Province", line: "the capital of Western Province, on the edge of the Barotse floodplain" },
  kapiri_mposhi: { province: "Central Province", line: "a busy junction town in Central Province, where the TAZARA railway begins" },
  chinsali: { province: "Muchinga Province", line: "the capital of Muchinga Province" },
};

/* What people buy and sell in each category, plus one practical tip. */
export const CAT_INFO = {
  phones: { what: "smartphones from Samsung, Tecno, Infinix, itel, iPhone, Huawei and Redmi, tablets, chargers, cables, earphones, power banks and smart watches", tip: "Check the IMEI (dial *#06#), test the charging port and the screen, and make sure the phone isn't locked to someone else's Google or Apple account before you pay." },
  electronics: { what: "TVs, speakers and home theatre systems, solar panels and inverters, cameras, decoders and gaming consoles", tip: "Ask the seller to switch it on in front of you, and test every port and the remote before you hand over money." },
  computers: { what: "laptops from HP, Dell, Lenovo, Acer and Apple, desktops, monitors, printers and computer parts", tip: "Check the battery health, the keyboard and the charger, and ask for the original Windows or Office licence if it's advertised." },
  vehicles: { what: "cars, SUVs, pick-ups, minibuses and trucks, from Toyota, Nissan, Honda, Mazda, Mitsubishi and more", tip: "Check the white book (registration) matches the chassis number, and meet at a busy place or a mechanic you trust before you pay." },
  vehicle_parts: { what: "engine parts, tyres, rims, batteries, body parts and car accessories like phone holders and chargers", tip: "Bring your old part or its number so you can compare, and ask whether the part is new, used or refurbished." },
  bikes: { what: "motorbikes, scooters, bicycles and spare parts", tip: "Take a short test ride, and check the papers and the frame number on a motorbike." },
  furniture: { what: "sofas, beds and mattresses, dining tables, wardrobes, office chairs, decor and garden furniture", tip: "Check for loose joints, damp and bed bugs, and agree on who arranges transport before you pay." },
  appliances: { what: "fridges, deep freezers, cookers and stoves, microwaves, washing machines, fans and small kitchen appliances", tip: "Ask to see it working, and check the seals on fridges and freezers." },
  fashion: { what: "women's and men's clothes, shoes, bags, jewellery and chitenge", tip: "Ask for clear photos in daylight and check sizes before you meet." },
  kids: { what: "prams, car seats, cots, toys, baby clothes and school uniforms", tip: "For car seats and cots, check for cracks, missing parts and the age of the item." },
  sports: { what: "gym and fitness equipment, football gear, camping and outdoor equipment", tip: "Check weights, cables and moving parts on gym equipment before you take it home." },
  building_tools: { what: "building materials, cement, roofing sheets, doors and windows, power tools, hand tools, plumbing and electrical supplies", tip: "Compare prices with hardware shops in town, and count quantities before you load." },
  farming: { what: "seeds, fertiliser, farm equipment, irrigation pumps and fresh produce", tip: "For seed and fertiliser, check the bag is sealed and the date on the label." },
  books: { what: "school textbooks, novels, stationery and study guides", tip: "Check the edition matches your school's book list." },
  music_games: { what: "musical instruments, video games, consoles and board games", tip: "Test instruments and consoles before you pay, and ask for all the cables and controllers." },
  property: { what: "houses and flats to rent, houses for sale, rooms, plots of land and commercial space", tip: "Never pay a deposit before you have seen the property and met the owner, and check the title deeds for land." },
  livestock: { what: "chickens and other poultry, goats, cattle, pigs, pets and animal feed", tip: "Look at the animals in person, and ask about vaccinations and where they came from." },
  other: { what: "everything that doesn't fit elsewhere, from tickets to collectables", tip: "Meet in a busy public place, check the item, and never send money in advance." },
};

export function landingTitle(town, cat) {
  const where = placeLabel(town);
  if (cat) return `${CATEGORY_LABEL[cat]} for sale in ${where}`;
  return town ? `Buy & sell in ${where} — second-hand and new` : "Buy & sell in Zambia — second-hand and new";
}

export function landingDescription(town, cat, count) {
  const where = placeLabel(town);
  const n = count ? `${count} ${count === 1 ? "listing" : "listings"} now. ` : "";
  if (cat) return `${n}Find ${CATEGORY_LABEL[cat].toLowerCase()} for sale in ${where}: ${CAT_INFO[cat].what}. Prices in Kwacha. Chat with sellers for free on Msika.`.slice(0, 300);
  return `${n}Free classifieds for ${where}. Phones, cars, furniture, electronics, clothes and more from people near you, priced in Kwacha. Post an ad for free on Msika.`;
}

/** The page's opening paragraphs. */
export function landingIntro(town, cat) {
  const where = placeLabel(town);
  const t = town ? TOWN_INFO[town] : null;
  const place = t ? `${where} is ${t.line}.` : "Msika covers every town in Zambia, from Lusaka and the Copperbelt to Livingstone, Chipata, Solwezi and Mongu.";
  if (cat) {
    const c = CAT_INFO[cat];
    return [
      `Looking for ${CATEGORY_LABEL[cat].toLowerCase()} in ${where}? On Msika you'll find ${c.what}, listed by people and shops ${town ? "in and around " + where : "across Zambia"}, with prices in Kwacha.`,
      `${place} Sellers post for free, and you can message them straight from the listing without sharing your number.`,
      `Buying tip: ${c.tip}`,
    ];
  }
  return [
    `Msika is a free buy and sell marketplace for ${where}. Find phones, cars, furniture, electronics, clothes, building materials and more from people and shops ${town ? "near you" : "in your town"}, priced in Kwacha.`,
    place,
    "Posting an ad is free and takes about two minutes: add a few photos, your price and your area, and buyers message you on Msika.",
  ];
}

export function landingFaq(town, cat) {
  const where = placeLabel(town);
  const what = cat ? CATEGORY_LABEL[cat].toLowerCase() : "something";
  return [
    { q: `How do I sell ${what} in ${where}?`, a: `Join Msika for free, tap "Sell", add a few photos, a price in Kwacha and your town. Your ad goes live straight away and buyers in ${where} can message you.` },
    { q: "Does it cost anything to post an ad?", a: "No. Posting on Msika is free, and there is no commission when you sell." },
    { q: `How do I buy safely in ${where}?`, a: "Chat on Msika, meet the seller in a busy public place, check the item before you pay, and never send money in advance. Sellers are rated by buyers after a confirmed sale." },
  ];
}

export { CATEGORIES, CATEGORY_LABEL, TOWN_LABEL };
