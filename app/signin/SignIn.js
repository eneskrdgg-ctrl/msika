"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ClientResponseError } from "pocketbase";
import { getPB } from "@/lib/pb";
import { useAuth, toast } from "@/lib/client";
import { TOWNS, normalisePhone } from "@/lib/labels";

function safeNext(n) {
  return n && n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/api") && !n.startsWith("/_") ? n : "/";
}

export default function SignIn() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = safeNext(sp.get("next"));
  const { user, ready } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [town, setTown] = useState("");
  const [hp, setHp] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (ready && user && !busy) router.replace(next); }, [ready, user]); // eslint-disable-line

  async function submit(e) {
    e.preventDefault();
    setErr("");
    const em = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(em)) { setErr("Enter a valid email address."); return; }
    if (password.length < 8) { setErr("Use at least 8 characters."); return; }
    const pb = getPB();
    setBusy(true);
    try {
      if (!isNew) {
        try {
          await pb.collection("users").authWithPassword(em, password);
          toast("Signed in. Mwaiseni!");
          router.replace(next);
          return;
        } catch (ex) {
          if (!(ex instanceof ClientResponseError) || ex.status !== 400) throw ex;
          // Unknown email or wrong password: offer to create the account.
          setIsNew(true);
          setErr("");
          setBusy(false);
          return;
        }
      }
      if (name.trim().length < 2) { setErr("Add your name so buyers know who you are."); setBusy(false); return; }
      if (phone && !normalisePhone(phone)) { setErr("Check your phone number, e.g. 097 123 4567."); setBusy(false); return; }
      try {
        await pb.collection("users").create({
          email: em, password, passwordConfirm: password, name: name.trim(),
          phone: phone ? "+" + normalisePhone(phone) : "", town: town || "", website: hp,
        });
      } catch (ex) {
        const taken = ex instanceof ClientResponseError && ex.response?.data?.email?.code === "validation_not_unique";
        if (taken) { setIsNew(false); throw new Error("That email already has an account with a different password."); }
        throw ex;
      }
      await pb.collection("users").authWithPassword(em, password);
      toast("Your account is ready. Mwaiseni!");
      router.replace(next === "/" ? "/sell" : next);
    } catch (ex) {
      let m = ex && ex.message && !(ex instanceof ClientResponseError) ? ex.message : "Something went wrong. Try again.";
      if (ex instanceof ClientResponseError) {
        if (ex.status === 429) m = "Too many tries. Wait a few minutes.";
        else if (ex.status === 403 || /banned|suspend/i.test(JSON.stringify(ex.response || {}))) m = "This account has been suspended. Contact us if you think this is a mistake.";
        else if (ex.status === 0) m = "You seem to be offline. Check your connection.";
        else {
          const d = ex.response?.data || {};
          const first = Object.values(d).find((v) => v && v.message);
          if (first) m = first.message;
        }
      }
      setErr(m);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="narrow card stack" onSubmit={submit} noValidate>
      <h1 style={{ fontSize: "var(--text-h2)" }}>Mwaiseni! Sign in or create your account.</h1>
      <p className="muted">One form for both. New here? We'll set up your account.</p>
      <div className="field">
        <label htmlFor="a-email">Email</label>
        <input id="a-email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => { setEmail(e.target.value); if (isNew) setIsNew(false); }} required />
      </div>
      <div className="field">
        <label htmlFor="a-pass">Password</label>
        <input id="a-pass" type="password" autoComplete={isNew ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        <span className="help">At least 8 characters.</span>
      </div>
      {isNew ? (
        <>
          <p className="notice">We couldn't sign you in with these details. If you're new, add your name, number and town to create your account. If you already have an account, check your password.</p>
          <div className="field">
            <label htmlFor="a-name">Your name</label>
            <input id="a-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
          </div>
          <div className="field">
            <label htmlFor="a-phone">Phone / WhatsApp</label>
            <input id="a-phone" type="tel" autoComplete="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 097 123 4567" maxLength={20} />
            <span className="help">Buyers use this to reach you. We add +260 for you.</span>
          </div>
          <div className="field">
            <label htmlFor="a-town">Town</label>
            <select id="a-town" value={town} onChange={(e) => setTown(e.target.value)}>
              <option value="">Choose…</option>
              {TOWNS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div className="hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label></div>
        </>
      ) : null}
      {err ? <p className="form-error" role="alert">{err}</p> : null}
      <button type="submit" className="btn btn-primary btn-block" disabled={busy}>{busy ? "Please wait…" : isNew ? "Create my account" : "Continue"}</button>
      <p className="small muted">By continuing you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy policy</Link>.</p>
      <p className="small muted">Forgot your password? <Link href="/contact?topic=account">Contact us and we'll help.</Link></p>
    </form>
  );
}
