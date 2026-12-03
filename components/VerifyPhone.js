"use client";
import { useEffect, useRef, useState } from "react";
import { useAuth, toast } from "@/lib/client";
import { getPB } from "@/lib/pb";

/**
 * "Verify with WhatsApp": we give the member a one-time code, WhatsApp opens with
 * "MSIKA 123456" ready to send to Msika's number, and the page waits for the confirmation.
 */
export default function VerifyPhone({ compact = false }) {
  const { user } = useAuth();
  const [step, setStep] = useState(null); // null | {link, text, number}
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [redo, setRedo] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [slow, setSlow] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);
  useEffect(() => { if (user && user.phone_verified) clearInterval(timer.current); }, [user]);
  if (!user) return null;

  if (user.phone_verified && !redo && !step) {
    return (
      <div className="small">
        <p className="verified-line"><span aria-hidden="true">✅</span> Your phone number is verified with WhatsApp.</p>
        {!compact ? <button type="button" className="linklike" onClick={() => setRedo(true)}>Changed your number? Verify the new one</button> : null}
      </div>
    );
  }

  async function start() {
    setBusy(true); setErr("");
    try {
      const res = await fetch("/server/wa/start", { method: "POST", headers: { authorization: "Bearer " + getPB().authStore.token } });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Try again.");
      setStep(data); setHidden(false); setSlow(false);
      window.open(data.link, "_blank", "noopener");
      // Wait for the webhook to mark the account verified (up to 15 minutes).
      clearInterval(timer.current);
      const until = Date.now() + 15 * 60e3;
      const before = user.updated;
      const began = Date.now();
      let tick = 0;
      timer.current = setInterval(async () => {
        if (Date.now() > until) { clearInterval(timer.current); return; }
        if (Date.now() - began > 60e3) setSlow(true);
        try {
          const r = await getPB().collection("users").authRefresh();
          if (r.record.phone_verified && r.record.updated !== before) { clearInterval(timer.current); setStep(null); setRedo(false); toast("Phone number verified ✅"); return; }
          if (++tick % 2 === 0) {
            const st = await fetch("/server/wa/status", { method: "POST", headers: { authorization: "Bearer " + getPB().authStore.token } }).then((x) => x.json()).catch(() => ({}));
            if (st.hidden) { clearInterval(timer.current); setHidden(true); }
          }
        } catch {}
      }, 4000);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }

  return (
    <div className={"verify-wa" + (compact ? " compact" : "")}>
      {!compact ? <p className="small"><strong>Verify your phone with WhatsApp.</strong> It's free and takes 10 seconds. Buyers trust verified sellers more.</p> : null}
      {step ? (
        <div className="small stack" style={{ gap: "var(--space-1)" }}>
          <p>WhatsApp should have opened with <strong>{step.text}</strong>. Just tap <strong>Send</strong>, then come back here.</p>
          <p className="muted">Didn't open? Send <strong>{step.text}</strong> on WhatsApp to <strong>+{step.number}</strong>.</p>
          <a className="btn btn-sm" href={step.link} target="_blank" rel="noopener">Open WhatsApp again</a>
          {hidden ? (
            <div className="form-error" role="alert">
              <p style={{ margin: 0 }}>We got your message, but your WhatsApp has a <strong>username</strong>, so WhatsApp hides your phone number from us.</p>
              <p style={{ margin: "var(--space-1) 0 0" }}>To verify: in WhatsApp go to <strong>Settings → Profile → Username</strong>, remove it, then tap below. You can add it back afterwards.</p>
              <button type="button" className="btn btn-sm" style={{ marginTop: "var(--space-1)" }} onClick={start}>Try again</button>
            </div>
          ) : (
            <p className="muted" aria-live="polite">Waiting for your message…{slow ? " Taking long? Make sure you sent it to +" + step.number + " without changing the text." : ""}</p>
          )}
        </div>
      ) : (
        <button type="button" className="btn btn-wa" onClick={start} disabled={busy}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.8-1.1-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.4Z" /></svg>
          {busy ? "Getting your code…" : "Verify with WhatsApp"}
        </button>
      )}
      {err ? <p className="err small" role="alert">{err}</p> : null}
    </div>
  );
}
