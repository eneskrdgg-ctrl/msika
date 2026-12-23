import Link from "next/link";
export const metadata = { alternates: { canonical: "/safety" }, title: "Safety tips for buying and selling", description: "Simple ways to stay safe when you buy or sell on Msika: meet in public, check before you pay, and never send money in advance." };
export default function Page() {
  return (
    <div className="wrap"><article className="prose">
      <h1>Stay safe on Msika</h1>
      <p>Most people on Msika are honest neighbours selling things they no longer need. A few simple habits keep it that way.</p>
      <h2>When you buy</h2>
      <ul>
        <li><strong>Meet in a busy public place.</strong> A mall, a filling station or outside a bank is better than a house or a quiet road. Go in daylight.</li>
        <li><strong>See it before you pay.</strong> Check the item works. Switch the phone on, test the TV, start the car.</li>
        <li><strong>Never send money in advance.</strong> Not for “transport”, not for “a deposit”, not by Airtel Money or MTN MoMo. If a seller insists, walk away.</li>
        <li><strong>Check phones and laptops.</strong> Make sure the phone is not locked to someone's account, and ask for the box or receipt where you can.</li>
        <li><strong>Cars and motorbikes:</strong> check the white book matches the seller's ID, and do the change of ownership at RTSA together.</li>
      </ul>
      <h2>When you sell</h2>
      <ul>
        <li><strong>Wait until the money is with you.</strong> For mobile money, check that it has arrived in your account — don't trust an SMS screenshot.</li>
        <li><strong>Watch out for fake “overpayments”.</strong> Nobody honest pays you too much and asks for change back.</li>
        <li><strong>Bring a friend</strong> when meeting a buyer, and tell someone where you are going.</li>
        <li><strong>Keep your details safe.</strong> Never share your PIN, OTP codes or passwords. Msika will never ask for them.</li>
      </ul>
      <h2>Signs of a scam</h2>
      <ul>
        <li>The price is far too good to be true.</li>
        <li>The other person is “out of the country” and wants to send a driver.</li>
        <li>They push you to hurry, or to move the payment off what you agreed.</li>
      </ul>
      <h2 id="badges">What the badges mean</h2>
      <ul>
        <li><strong>Phone verified</strong> — the member proved they own their phone number by sending us a code on WhatsApp.</li>
        <li><strong>Verified seller</strong> — the Msika team has checked this seller: their phone number, and who they are or the business they run. It is not a guarantee of every item, so still check before you pay.</li>
        <li><strong>Shop</strong> — a local business selling brand-new stock, not a private person selling second-hand. Shops may show “Ask for price” and quote you in chat.</li>
        <li><strong>Stars</strong> — ratings from buyers. A buyer can only rate after the seller confirms the sale in chat.</li>
      </ul>
      <h2>Report it</h2>
      <p>If something feels wrong, tap <strong>Report</strong> on the listing. We check every report and remove listings and accounts that break the rules. If you have been robbed or cheated, report it to the nearest police station too.</p>
      <p><Link href="/">Back to the market</Link></p>
    </article></div>
  );
}
