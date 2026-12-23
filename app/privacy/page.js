import Link from "next/link";
export const metadata = { alternates: { canonical: "/privacy" },
  title: "Privacy policy",
  description: "What Msika collects, what is public, what we keep on your phone, who helps us run the site, and your rights under Zambia's Data Protection Act.",
};
export default function Page() {
  return (
    <div className="wrap"><article className="prose">
      <h1>Privacy policy</h1>
      <p className="muted"><em>Last updated: 21 December 2026</em></p>
      <p>Msika (getmsika.com) is a free marketplace for buying and selling in Zambia. This page explains what we collect, why, and the choices you have. We follow Zambia's Data Protection Act No. 3 of 2021.</p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Your account:</strong> email, password (stored encrypted), name, phone/WhatsApp number, town and profile photo. If you join with Google, we receive your name and email from Google.</li>
        <li><strong>What you post:</strong> listings, photos, prices and descriptions, plus your saved items, saved searches, reviews and reports.</li>
        <li><strong>Messages:</strong> chats between buyers and sellers on Msika, and messages you send us through the Contact page.</li>
        <li><strong>Phone check:</strong> when you confirm your number, we receive the WhatsApp message you send us with the code, and nothing else from your WhatsApp.</li>
      </ul>

      <h2>What is public</h2>
      <p>Your name, profile photo, town, the date you joined, your rating, your listings and your phone number, so buyers can contact you. Your email address is never shown.</p>

      <h2>Why we use it</h2>
      <p>To run the marketplace, let buyers reach sellers, send you messages you asked for (such as new-message and saved-search alerts), keep the site safe from scams and spam, and answer your questions. We don't sell your data and we don't show ads based on it.</p>

      <h2>Cookies and storage on your phone</h2>
      <p>Msika does not use advertising or tracking cookies, and we don't use outside analytics tools. We only keep a few small things in your browser so the site works:</p>
      <ul>
        <li>your sign-in, so you stay signed in;</li>
        <li>a random code (not your name) used to count listing views once;</li>
        <li>the listings you viewed recently, your last search and the town you picked, so the home page can show them again;</li>
        <li>whether you closed the "Get the app" box.</li>
      </ul>
      <p>You can clear these at any time in your browser settings. Signing out removes your sign-in.</p>

      <h2>Who helps us run Msika</h2>
      <ul>
        <li><strong>Hostinger</strong> hosts the website, the database and our email.</li>
        <li><strong>Google</strong>, only if you choose "Continue with Google".</li>
        <li><strong>WhatsApp (Meta)</strong> delivers the phone-check messages.</li>
        <li><strong>OpenStreetMap</strong> provides the map pictures on listings; your browser loads them directly.</li>
      </ul>
      <p>They only get what they need to do this work. Some of them may store data outside Zambia.</p>

      <h2>How long we keep it</h2>
      <p>We keep your account and listings until you delete them. Deleted accounts and listings are removed from the site straight away. Messages you send us through the Contact page are kept only as long as needed to answer them.</p>

      <h2>Your rights</h2>
      <p>You can ask to see the personal data we hold about you, correct it, or have it deleted, and you can object to how we use it. You can change most details yourself in <Link href="/account/profile">Edit profile</Link>, delete any listing at any time, and delete your whole account there too; your listings go with it. For anything else, use our <Link href="/contact">Contact page</Link> and we will reply as soon as we can. If you are not happy with our answer, you can complain to Zambia's Office of the Data Protection Commissioner.</p>

      <h2>Changes</h2>
      <p>We may update this policy. We'll change the date above when we do.</p>
    </article></div>
  );
}
