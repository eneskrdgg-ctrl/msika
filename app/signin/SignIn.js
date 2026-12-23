"use client";
import { saveRef } from "@/lib/ref";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ClientResponseError } from "pocketbase";
import { getPB } from "@/lib/pb";
import { useAuth, toast, savePhone, saveStreet, sendEmailConfirm, checkContact, EMAIL_TAKEN, PHONE_TAKEN } from "@/lib/client";
import AddressFields from "@/components/AddressFields";
import { areasFor } from "@/lib/areas";
import { passwordMissing, PASSWORD_HINT } from "@/lib/labels";
import { setRemember } from "@/lib/idle";
import PasswordField from "@/components/PasswordField";
import PhoneInput from "@/components/PhoneInput";
import { joinPhone, DEFAULT_COUNTRY } from "@/lib/countries";
import GoogleButton from "@/components/GoogleButton";
import AppDownload from "@/components/AppDownload";

function safeNext(n) {
  return n && n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/api") && !n.startsWith("/_") ? n : "/";
}

function messageFor(ex, fallback) {
  if (!(ex instanceof ClientResponseError)) return (ex && ex.message) || fallback;
  if (ex.status === 429) return "Too many tries. Wait a few minutes.";
  if (ex.status === 0) return "You seem to be offline. Check your connection.";
  const d = ex.response?.data || {};
  const first = Object.values(d).find((v) => v && v.message);
  return first ? first.message : fallback;
}

export default function SignIn() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = safeNext(sp.get("next"));
  const { user, ready } = useAuth();
  const [mode, setMode] = useState(sp.get("mode") === "signup" ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [cc, setCc] = useState(DEFAULT_COUNTRY);
  const [town, setTown] = useState("");
  const [area, setArea] = useState("");
  const [street, setStreet] = useState("");
  const [agree, setAgree] = useState(false);
  const [keep, setKeep] = useState(true);
  const [hp, setHp] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (ready && user && !busy) router.replace(next); }, [ready, user]); // eslint-disable-line
  useEffect(() => { setErr(""); }, [mode]);

  async function signin(e) {
    e.preventDefault();
    setErr("");
    const em = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(em)) { setErr("Enter a valid email address."); return; }
    if (!password) { setErr("Enter your password."); return; }
    setBusy(true);
    try {
      setRemember(keep);
      await getPB().collection("users").authWithPassword(em, password);
      toast("Signed in. Mwaiseni!");
      router.replace(next);
    } catch (ex) {
      if (ex instanceof ClientResponseError && ex.status === 400) setErr("That email and password don't match. New here? Choose “Join free” above.");
      else if (ex instanceof ClientResponseError && ex.status === 403) setErr("This account has been suspended. Contact us if you think this is a mistake.");
      else setErr(messageFor(ex, "Couldn't sign you in. Try again."));
    } finally {
      setBusy(false);
    }
  }

  async function signup(e) {
    e.preventDefault();
    setErr("");
    const em = email.trim().toLowerCase();
    if (name.trim().length < 2) { setErr("Add your name so buyers know who you are."); return; }
    if (!/^\S+@\S+\.\S+$/.test(em)) { setErr("Enter a valid email address."); return; }
    if (passwordMissing(password).length) { setErr(PASSWORD_HINT); return; }
    const full = phone ? joinPhone(cc, phone) : "";
    if (phone && !full) { setErr("Check your phone number, e.g. 097 123 4567."); return; }
    if (!town) { setErr("Choose your town."); return; }
    if (areasFor(town) && !area.trim()) { setErr("Choose your area in " + (town === "lusaka" ? "Lusaka" : "your town") + "."); return; }
    if (!agree) { setErr("Please agree to the Terms and Privacy policy."); return; }
    setBusy(true);
    const pb = getPB();
    try {
      const chk = await checkContact({ email: em, ...(full ? { phone: "+" + full } : {}) });
      if (chk.email === "taken") throw new Error(EMAIL_TAKEN);
      if (chk.email === "invalid") throw new Error("Enter a valid email address.");
      if (chk.phone === "taken") throw new Error(PHONE_TAKEN);
      try {
        await pb.collection("users").create({ email: em, password, passwordConfirm: password, name: name.trim(), town: town || "", area: area.trim(), website: hp });
      } catch (ex) {
        if (ex instanceof ClientResponseError && ex.response?.data?.email?.code === "validation_not_unique") throw new Error(EMAIL_TAKEN);
        throw ex;
      }
      setRemember(keep);
      await pb.collection("users").authWithPassword(em, password);
      const uid = pb.authStore.record.id;
      await saveRef(pb);
      if (full) { try { await savePhone(uid, "+" + full); } catch {} }
      if (street.trim()) { try { await saveStreet(uid, street.trim()); } catch {} }
      try { await sendEmailConfirm(em); } catch {}
      toast("Account ready! Check your email to confirm it.");
      router.replace(next === "/" ? "/sell" : next);
    } catch (ex) {
      setErr(messageFor(ex, "Couldn't create your account. Try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="narrow card stack">
      <h1 style={{ fontSize: "var(--text-h2)" }}>Mwaiseni! Welcome to Msika.</h1>
      <div className="tabs" role="tablist" style={{ marginBlock: 0 }}>
        <button type="button" role="tab" aria-selected={mode === "signup"} onClick={() => setMode("signup")}>Join free</button>
        <button type="button" role="tab" aria-selected={mode === "signin"} onClick={() => setMode("signin")}>Sign in</button>
      </div>

      <GoogleButton onDone={() => { toast("Signed in with Google. Mwaiseni!"); router.replace(next); }} onError={setErr} />

      {mode === "signup" ? (
        <form className="stack" onSubmit={signup} noValidate>
          <p className="muted small">Members can see sellers' phone numbers, chat with sellers, save items and post for free.</p>
          <div className="field">
            <label htmlFor="a-name">Your name</label>
            <input id="a-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
          </div>
          <div className="field">
            <label htmlFor="a-email">Email</label>
            <input id="a-email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <PasswordField id="a-pass" value={password} onChange={setPassword} />
          <PhoneInput id="a-phone" label="Phone (optional)" iso={cc} onIso={setCc} value={phone} onChange={setPhone}
            help="Needed if you want to sell. Only signed-in members can see it." />
          <AddressFields prefix="a" town={town} setTown={setTown} area={area} setArea={setArea} street={street} setStreet={setStreet} />
          <label className="check small"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> <span>I agree to the <Link href="/terms" target="_blank">Terms</Link> and <Link href="/privacy" target="_blank">Privacy policy</Link>.</span></label>
          <label className="check small"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} /> <span>Keep me signed in on this device</span></label>
          <div className="hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label></div>
          {err ? <p className="form-error" role="alert">{err}</p> : null}
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>{busy ? "Creating your account…" : "Create my account"}</button>
          <p className="small muted">Already a member? <button type="button" className="linkish" onClick={() => setMode("signin")}>Sign in</button></p>
        </form>
      ) : null}
      {mode === "signup" ? <AppDownload /> : null}
      {mode === "signup" ? null : (
        <form className="stack" onSubmit={signin} noValidate>
          <div className="field">
            <label htmlFor="b-email">Email</label>
            <input id="b-email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="b-pass">Password</label>
            <div className="pw-wrap">
              <input id="b-pass" type={showPw ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? "Hide password" : "Show password"}>{showPw ? "Hide" : "Show"}</button>
            </div>
          </div>
          <label className="check small"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} /> <span>Keep me signed in on this device</span></label>
          {err ? <p className="form-error" role="alert">{err}</p> : null}
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
          <p className="small muted">New to Msika? <button type="button" className="linkish" onClick={() => setMode("signup")}>Join free</button></p>
          <p className="small muted"><Link href="/forgot">Forgot your password?</Link></p>
        </form>
      )}
    </div>
  );
}
