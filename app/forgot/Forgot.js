"use client";
import Link from "next/link";
import { useState } from "react";
import { getPB } from "@/lib/pb";

export default function Forgot() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");
  const [err, setErr] = useState("");
  async function submit(e) {
    e.preventDefault();
    const em = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(em)) { setErr("Enter the email you signed up with."); return; }
    setErr(""); setState("busy");
    try {
      await getPB().collection("users").requestPasswordReset(em);
      setState("done");
    } catch (ex) {
      setState("idle");
      setErr(ex && ex.status === 429 ? "Too many tries. Wait a few minutes." : "We couldn't send the email right now. Try again later, or contact us.");
    }
  }
  if (state === "done") {
    return (
      <div className="narrow card stack">
        <h1 style={{ fontSize: "var(--text-h2)" }}>Check your email</h1>
        <p className="muted">If an account uses {email.trim()}, we've sent it a link to choose a new password. It can take a few minutes; check your spam folder too.</p>
        <Link className="btn" href="/signin?mode=signin">Back to sign in</Link>
      </div>
    );
  }
  return (
    <form className="narrow card stack" onSubmit={submit} noValidate>
      <h1 style={{ fontSize: "var(--text-h2)" }}>Forgot your password?</h1>
      <p className="muted">Enter your email and we'll send you a link to choose a new one.</p>
      <div className="field">
        <label htmlFor="fg-email">Email</label>
        <input id="fg-email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      {err ? <p className="form-error" role="alert">{err}</p> : null}
      <button type="submit" className="btn btn-primary btn-block" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Send reset link"}</button>
      <p className="small muted">Remembered it? <Link href="/signin?mode=signin">Sign in</Link></p>
    </form>
  );
}
