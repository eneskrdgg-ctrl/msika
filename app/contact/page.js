import { Suspense } from "react";
import ContactForm from "./ContactForm";
export const metadata = { alternates: { canonical: "/contact" }, title: "Contact Msika", description: "Questions, problems with an account or a listing, or ideas for Msika? Send us a message." };
export default function Page() {
  return (
    <div className="wrap">
      <div className="prose">
        <h1>Talk to us.</h1>
        <p>Questions, a problem with a listing, or an idea to make Msika better? Send us a message and we'll get back to you by email.</p>
        <Suspense fallback={null}><ContactForm /></Suspense>
        <p className="small muted">To report a listing, use the Report button on the listing itself — it's faster.</p>
        <h2>Other ways to reach us</h2>
        <ul>
          <li>Email: <a href="mailto:info@getmsika.com">info@getmsika.com</a></li>
          <li>Facebook: <a href="https://www.facebook.com/1462920000241341" rel="noopener" target="_blank">Msika · Buy &amp; Sell Zambia</a></li>
          <li>Instagram: <a href="https://www.instagram.com/getmsika" rel="noopener" target="_blank">@getmsika</a></li>
          <li>Support: open 24/7. Write to us any time, day or night.</li>
          <li>Based in Lusaka, Zambia.</li>
        </ul>
      </div>
    </div>
  );
}
