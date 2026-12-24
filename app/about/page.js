import Link from "next/link";
import { MarketStall } from "@/components/Icons";
export const metadata = { alternates: { canonical: "/about" }, title: "About Msika — Zambia's local marketplace", description: "Msika means “market” in Nyanja. We make it easy for Zambians to buy and sell near them — second-hand deals from neighbours and brand-new stock from local shops — in Kwacha, with safe chat built in." };
export default function Page() {
  return (
    <div className="wrap"><article className="prose">
      <MarketStall style={{ background: "var(--color-primary)", borderRadius: "var(--radius-card)", padding: 16, width: 128, height: 112 }} />
      <h1>Mwaiseni to Msika</h1>
      <p><em>Msika</em> means “market” in Nyanja. That is what we are building: a market that fits in your pocket, open day and night, in every town in Zambia.</p>
      <h2>Why Msika</h2>
      <p>Every home has things it doesn't use any more — a phone in a drawer, a sofa in the corner, a bicycle the kids have outgrown. Someone nearby is looking for exactly that. Msika puts the two of you in touch.</p>
      <h2>Second-hand deals and local shops</h2>
      <p>Msika is for private people selling things they no longer need, and for local shops selling brand-new stock. Shop listings carry a green <strong>Shop</strong> label, and some say “Ask for price” because the shop quotes you in chat. Use the <strong>Seller</strong> filter to see only private sellers or only shops.</p>
      <h2>How it works</h2>
      <ol>
        <li><strong>Post it.</strong> Take up to three photos, add a price in Kwacha and your town. It's free.</li>
        <li><strong>Get a message.</strong> Buyers find your item and message you in Msika chat — they can also share their location to meet up.</li>
        <li><strong>Meet and sell.</strong> Agree the price, meet somewhere safe, and hand it over.</li>
      </ol>
      <p>No middleman, no fees, no complicated checkout. Just people buying and selling, like at the market.</p>
      <h2>Built for Zambia</h2>
      <p>Msika is light, so it works on any Android phone and on slow data. Prices are in Kwacha. Towns are our towns — from Lusaka and the Copperbelt to Livingstone, Chipata and Mongu.</p>
      <h2>Keeping it safe</h2>
      <p>We check reports and remove listings and people who break the rules. Read our <Link href="/safety">Safety tips</Link> before you meet someone.</p>
      <h2>Who we are</h2>
      <p>Msika is run from Lusaka, Zambia, and our support is open 24/7. Email us at <a href="mailto:info@getmsika.com">info@getmsika.com</a> or use the <Link href="/contact">contact form</Link>. Follow us on <a href="https://www.facebook.com/1462920000241341" rel="noopener" target="_blank">Facebook</a> and <a href="https://www.instagram.com/getmsika" rel="noopener" target="_blank">Instagram</a>.</p>
    </article></div>
  );
}
