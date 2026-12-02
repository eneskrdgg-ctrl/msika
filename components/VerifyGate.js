"use client";
import { useState } from "react";
import { getPB } from "@/lib/pb";
import { useAuth, toast } from "@/lib/client";
import VerifyPhone from "./VerifyPhone";

/** Shown instead of a form when the site asks members to verify before posting or messaging. */
export default function VerifyGate({ what = "continue" }) {
  const { user } = useAuth();
  const [sent, setSent] = useState(false);
  async function resend() {
    try { await getPB().collection("users").requestVerification(user.email); setSent(true); toast("Check your email"); }
    catch { toast("Couldn't send the email. Try WhatsApp instead."); }
  }
  return (
    <div className="narrow card stack">
      <h1 style={{ fontSize: "var(--text-h2)" }}>One quick check first</h1>
      <p className="muted">To keep Msika free of fake accounts, verify your phone or email to {what}.</p>
      <VerifyPhone />
      <p className="small muted">
        Or confirm your email: {sent ? "we sent you a link — open it, then refresh this page." : <button type="button" className="linklike" onClick={resend}>send me a confirmation link</button>}
      </p>
    </div>
  );
}
