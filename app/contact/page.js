import { Suspense } from "react";
import ContactForm from "./ContactForm";
export const metadata = { title: "Contact Msika", description: "Questions, problems with an account or a listing, or ideas for Msika? Send us a message." };
export default function Page() {
  return (
    <div className="wrap">
      <div className="prose">
        <h1>Talk to us.</h1>
        <p>Questions, a problem with a listing, or an idea to make Msika better? Send us a message and we'll get back to you by email.</p>
        <Suspense fallback={null}><ContactForm /></Suspense>
        <p className="small muted">To report a listing, use the Report button on the listing itself — it's faster.</p>
      </div>
    </div>
  );
}
