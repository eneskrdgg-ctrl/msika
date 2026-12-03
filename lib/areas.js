// Neighbourhoods for the bigger towns. "Other" lets people type their own.
const L = (s) => s.split("|");
export const AREAS = {
  lusaka: L("Avondale|Bauleni|Bonaventure|Brentwood|Chainama|Chaisa|Chalala|Chamba Valley|Chawama|Chazanga|Chelstone|Chilenje|Chinika|Chipata Compound|Chudleigh|Chunga|Civic Centre|Emmasdale|Foxdale|Garden|George|Ibex Hill|Jack|John Howard|John Laing|Kabanana|Kabulonga|Kabwata|Kalikiliki|Kalingalinga|Kalundu|Kamanga|Kamwala|Kamwala South|Kanyama|Kaunda Square|Leopards Hill|Libala|Lilayi|Longacres|Lusaka West|Makeni|Mandevu|Marapodi|Matero|Meanwood|Misisi|Mtendere|Mtendere East|Munali|New Kasama|Ng'ombe|Northmead|Nyumba Yanga|Olympia|PHI|Rhodes Park|Roma|Salama Park|Silverest|State Lodge|Thorn Park|Town Centre (CBD)|Woodlands|Woodlands Extension"),
  kitwe: L("Buchi|Bulangililo|Chamboli|Chimwemwe|Garneton|Ipusukilo|Itimpi|Kamitondo|Kitwe CBD|Kwacha|Luangwa|Mindolo|Ndeke|Nkana East|Nkana West|Parklands|Race Course|Riverside|Twatasha|Wusakile"),
  ndola: L("Chifubu|Chipulukusu|Dola Hill|Hillcrest|Itawa|Kabushi|Kanini|Kansenshi|Lubuto|Masala|Mushili|Ndeke|Ndola CBD|Ndola West|Nkwazi|Northrise|Pamodzi|Skyways|Twapia"),
  livingstone: L("Dambwa|Dambwa North|Highlands|Libuyu|Linda|Malota|Maramba|Ngwenya|Nottie Broadie|Town Centre|Zambezi Sawmills"),
  kabwe: L("Bwacha|Chililalila|Highridge|Kabwe CBD|Kasanda|Katondo|Makululu|Mine Township|Nakoli|Ngungu"),
};
export const OTHER_AREA = "__other";
export const areasFor = (town) => AREAS[town] || null;
