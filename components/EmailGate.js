"use client";
// Shown on the sell page until the member has confirmed their email.
import { useEffect, useState } from "react";
import { getPB } from "@/lib/pb";
import { useAuth, toast, sendEmailConfirm } from "@/lib/client";

export default function EmailGate() {
  const { user } = useAuth();
  const [state, setState] = useState("idle");
  async function refresh(quiet) {
    try {
      const r = (await getPB().collection("users").authRefresh()).record;
      if (!r.verified && !quiet) toast("Not confirmed yet. Open the link in the email first.");
    } catch {}
  }
  // Coming back from the email app: check again.
  useEffect(() => {
    const on = () => { if (document.visibilityState === "visible") refresh(true); };
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  async function resend() {
    setState("busy");
    try { await sendEmailConfirm(user.email); setState("sent"); }
    catch (e) { setState("idle"); toast(e && e.status === 429 ? "Too many tries. Wait a few minutes." : "Couldn't send the email. Try again later."); }
  }
  if (!user) return null;
  return (
    <div className="narrow card stack">
      <h1 style={{ fontSize: "var(--text-h2)" }}>Confirm your email to post</h1>
      <p className="muted">To keep Msika free of fake accounts, please confirm your email before you post a listing. We sent a link to <strong>{user.email}</strong> when you joined.</p>
      <ol className="small muted" style={{ paddingLeft: "1.2em", margin: 0 }}>
        <li>Open the email from Msika (check spam too).</li>
        <li>Tap <strong>Confirm my email</strong>.</li>
        <li>Come back here and tap <strong>I've confirmed</strong>.</li>
      </ol>
      <button type="button" className="btn btn-primary btn-block" onClick={() => refresh(false)}>I've confirmed</button>
      <button type="button" className="btn btn-block" onClick={resend} disabled={state !== "idle"}>
        {state === "sent" ? "Sent. Check your email" : state === "busy" ? "Sending…" : "Send the link again"}
      </button>
    </div>
  );
}
