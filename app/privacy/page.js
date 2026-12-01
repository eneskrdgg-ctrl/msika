import Link from "next/link";
export const metadata = { title: "Privacy policy", description: "What we collect, why, and how to delete it." };
export default function Page() {
  return (
    <div className="wrap"><article className="prose">
      <h1>Privacy policy</h1>
      <p className="muted"><em>Last updated: 1 December 2026</em></p>
      <p><strong>What we collect.</strong> Your email and password (stored encrypted), your name, phone/WhatsApp number, town and profile photo, the listings and photos you post, your saved items and reports, and messages you send us.</p>
      <p><strong>What is public.</strong> Your name, profile photo, town, the date you joined, your listings and your phone number — so buyers can contact you. Your email address is never shown.</p>
      <p><strong>Why.</strong> To run the marketplace, let buyers reach sellers, keep the site safe and answer your messages. We don't sell your data and we don't show ads based on it.</p>
      <p><strong>Views.</strong> To count listing views we store a random code in your browser, not your name.</p>
      <p><strong>Deleting.</strong> Delete any listing at any time, or delete your whole account from <Link href="/account/profile">Edit profile</Link>; your listings go with it. Contact us if you need help.</p>
      <p><strong>Contact.</strong> Questions about your data? Use our <Link href="/contact">Contact page</Link>.</p>
    </article></div>
  );
}
