"use client";
// Opened from the confirmation email: /verify-email?token=...
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getPB } from "@/lib/pb";

export default function ConfirmEmail() {
  const token = useSearchParams().get("token") || "";
  const [state, setState] = useState(token ? "busy" : "bad");
  useEffect(() => {
    if (!token) return;
    const pb = getPB();
    pb.collection("users").confirmVerification(token)
      .then(async () => {
        if (pb.authStore.isValid) await pb.collection("users").authRefresh().catch(() => {});
        setState("done");
      })
      .catch(() => setState("bad"));
  }, [token]);
  if (state === "busy") return <div className="narrow card"><p className="muted">Confirming your email…</p></div>;
  if (state === "done") {
    return (
      <div className="narrow card stack">
        <h1 style={{ fontSize: "var(--text-h2)" }}>Email confirmed ✅</h1>
        <p className="muted">Thank you! You can now post listings on Msika.</p>
        <Link className="btn btn-primary" href="/sell">Post a listing</Link>
      </div>
    );
  }
  return (
    <div className="narrow card stack">
      <h1 style={{ fontSize: "var(--text-h2)" }}>This link didn't work</h1>
      <p className="muted">It may have expired or already been used. Sign in and go to “Post” to get a new link.</p>
      <Link className="btn btn-primary" href="/sell">Get a new link</Link>
    </div>
  );
}
