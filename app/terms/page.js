import Link from "next/link";
export const metadata = { alternates: { canonical: "/terms" }, title: "Terms of use", description: "The simple rules for using Msika: post honest listings, what you are not allowed to sell, keeping your account safe, and what happens when rules are broken." };
export default function Page() {
  return (
    <div className="wrap"><article className="prose">
      <h1>Terms of use</h1>
      <p className="muted"><em>Last updated: 1 December 2026</em></p>
      <p>By using Msika you agree to these rules.</p>
      <ol>
        <li><strong>Msika is a meeting place.</strong> We show listings; we don't own, check or sell the items, and we are not part of any deal. Buyers and sellers deal with each other directly and are responsible for it.</li>
        <li><strong>Be honest.</strong> Only post items you own and are allowed to sell, with real photos, a fair description and a real price in Kwacha. Shops selling brand-new stock in bulk may mark an item “Ask for price” and quote buyers directly in Msika chat; they must still answer price questions honestly.</li>
        <li><strong>Not allowed:</strong> stolen goods, weapons and ammunition, drugs, alcohol and tobacco sales to minors, medicines, counterfeit goods, live wild animals, adult content, and anything illegal in Zambia. Also no jobs, services pretending to be items, or the same item posted many times.</li>
        <li><strong>Your account.</strong> Keep your password safe. You are responsible for what is posted from your account. One person, one account.</li>
        <li><strong>We can remove content.</strong> We may hide or remove any listing and suspend any account that breaks these rules, without notice.</li>
        <li><strong>No guarantees.</strong> Msika is offered as it is. We are not responsible for losses from deals made through the site. Follow our <Link href="/safety">Safety tips</Link>.</li>
        <li><strong>Changes.</strong> We may update these terms. We'll change the date above when we do.</li>
      </ol>
      <p>Questions? <Link href="/contact">Contact us</Link>.</p>
    </article></div>
  );
}
