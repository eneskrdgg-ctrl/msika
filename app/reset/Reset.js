"use client";
// Opened from the password-reset email: /reset?token=...
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { getPB } from "@/lib/pb";
import { passwordMissing, PASSWORD_HINT } from "@/lib/labels";
import PasswordField from "@/components/PasswordField";

export default function Reset() {
  const token = useSearchParams().get("token") || "";
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [state, setState] = useState("idle");
  const [err, setErr] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (passwordMissing(pw).length) { setErr(PASSWORD_HINT); return; }
    if (pw !== pw2) { setErr("The two passwords don't match."); return; }
    setErr(""); setState("busy");
    try {
      await getPB().collection("users").confirmPasswordReset(token, pw, pw);
      setState("done");
    } catch (ex) {
      setState("idle");
      setErr(ex && ex.status === 429 ? "Too many tries. Wait a few minutes." : "This link has expired or was already used. Ask for a new one.");
    }
  }

  if (!token) {
    return (
      <div className="narrow card stack">
        <h1 style={{ fontSize: "var(--text-h2)" }}>This link isn't complete</h1>
        <p className="muted">Open the link from your email again, or ask for a new one.</p>
        <Link className="btn btn-primary" href="/forgot">Get a new link</Link>
      </div>
    );
  }
  if (state === "done") {
    return (
      <div className="narrow card stack">
        <h1 style={{ fontSize: "var(--text-h2)" }}>Password changed</h1>
        <p className="muted">You can now sign in with your new password.</p>
        <Link className="btn btn-primary" href="/signin?mode=signin">Sign in</Link>
      </div>
    );
  }
  return (
    <form className="narrow card stack" onSubmit={submit} noValidate>
      <h1 style={{ fontSize: "var(--text-h2)" }}>Choose a new password</h1>
      <PasswordField id="r-pass" label="New password" value={pw} onChange={setPw} />
      <div className="field">
        <label htmlFor="r-pass2">Type it again</label>
        <input id="r-pass2" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} maxLength={72} />
      </div>
      {err ? <p className="form-error" role="alert">{err}</p> : null}
      {err && err.startsWith("This link") ? <Link href="/forgot">Get a new link</Link> : null}
      <button type="submit" className="btn btn-primary btn-block" disabled={state === "busy"}>{state === "busy" ? "Saving…" : "Save new password"}</button>
    </form>
  );
}
