// Landing page for ads and shared links: getmsika.com/start?ref=tiktok
import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import { fetchListings } from "@/lib/pb";
import { CATEGORIES, SITE_URL } from "@/lib/labels";

export const revalidate = 300;
export const metadata = {
  title: "Sell for free in Zambia",
  description: "Post your phone, car, furniture or anything else on Msika for free. Buyers near you message you in Msika chat. No fees, prices in Kwacha.",
  alternates: { canonical: `${SITE_URL}/start` },
  openGraph: { title: "Sell your stuff for free on Msika", description: "Free ads for all of Zambia. Post in 2 minutes, get messages from buyers near you." },
};

const STEPS = [
  ["📸", "Take photos", "Snap your item with your phone."],
  ["💰", "Set your price", "In Kwacha, and choose your town."],
  ["💬", "Get messages", "Buyers chat with you on Msika. Meet and sell."],
];
const WHY = [
  ["Free", "No posting fees and no commission. Ever."],
  ["All of Zambia", "Lusaka, Copperbelt, Livingstone, Chipata, Mongu and more."],
  ["Safe chat", "Talk to buyers inside Msika. Share your location only when you want."],
  ["Light", "Works on any Android phone, even on slow data."],
];
const FAQ = [
  ["Does it cost anything?", "No. Posting and selling on Msika is free."],
  ["What can I sell?", "Phones, laptops, TVs, cars and parts, furniture, clothes, baby things and much more. Weapons, drugs and stolen goods are not allowed."],
  ["How do buyers pay me?", "You agree the price in chat and meet. Buyers pay you directly, in cash or mobile money. Never send money before you see the item."],
  ["How long does my ad stay up?", "60 days. You can renew it with one tap."],
];

export default async function Page() {
  let items = [], total = 0;
  try { const r = await fetchListings({}, 1); items = r.items.slice(0, 8); total = r.totalItems; } catch {}
  return (
    <div className="wrap start">
      <section className="start-hero">
        <p className="start-kicker">Free ads · All of Zambia</p>
        <h1>Sell your stuff <em>for free</em> on Msika</h1>
        <p className="start-lead">That phone in the drawer, the sofa you don't use, the car parts in the garage. Someone near you is looking for them.</p>
        <Link href="/sell" className="btn btn-primary start-cta">Post your free ad</Link>
        <p className="small muted">Takes about 2 minutes. Join free with email or Google.</p>
      </section>

      <section className="start-steps" aria-label="How it works">
        {STEPS.map(([i, t, d], n) => (
          <div key={t} className="card start-step"><span className="start-ico" aria-hidden="true">{i}</span><strong>{n + 1}. {t}</strong><span className="small muted">{d}</span></div>
        ))}
      </section>

      <section>
        <h2 className="start-h">What people sell on Msika</h2>
        <div className="start-cats">
          {CATEGORIES.map(([v, l]) => <Link key={v} href={`/category/${v}`} className="chip">{l}</Link>)}
        </div>
      </section>

      <section className="start-why">
        {WHY.map(([t, d]) => <div key={t}><strong>{t}</strong><span className="small muted">{d}</span></div>)}
      </section>

      {items.length ? (
        <section>
          <h2 className="start-h">Just posted{total > 8 ? ` · ${total.toLocaleString("en-US")} ads live` : ""}</h2>
          <div className="grid">{items.map((l) => <ListingCard key={l.id} l={l} />)}</div>
        </section>
      ) : null}

      <section className="start-faq">
        <h2 className="start-h">Questions</h2>
        {FAQ.map(([q, a]) => <details key={q} className="card"><summary>{q}</summary><p className="small">{a}</p></details>)}
      </section>

      <section className="start-end card">
        <strong>Ready? Your first ad is free.</strong>
        <Link href="/sell" className="btn btn-primary start-cta">Post your free ad</Link>
      </section>
    </div>
  );
}
