"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { getPB } from "@/lib/pb";
import { useAuth } from "@/lib/client";
import { CONTACT_TOPICS } from "@/lib/labels";

export default function ContactForm() {
  const sp = useSearchParams();
  const { user } = useAuth();
  const initialTopic = CONTACT_TOPICS.some(([v]) => v === sp.get("topic")) ? sp.get("topic") : "general";
  const [f, setF] = useState({ name: "", email: "", phone: "", topic: initialTopic, message: "", website: "" });
  const [state, setState] = useState("idle");
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const body = { ...f, name: (f.name || user?.name || "").trim(), email: (f.email || user?.email || "").trim(), message: f.message.trim() };
    if (!body.name || !/^\S+@\S+\.\S+$/.test(body.email) || !body.message) { setErr("Please fill in your name, email and message."); return; }
    setState("busy"); setErr("");
    try {
      await getPB().collection("messages").create(body);
      setState("done");
    } catch (ex) {
      setErr(ex && ex.status === 429 ? "You've sent a few messages already. Please wait a few minutes." : "Could not send. Check your details and try again.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div className="card stack">
        <h2 style={{ fontSize: "var(--text-h3)" }}>Zikomo! Your message is on its way.</h2>
        <p className="muted">We usually reply within two working days.</p>
      </div>
    );
  }
  return (
    <form className="card stack" onSubmit={submit} noValidate>
      <div className="two">
        <div className="field"><label htmlFor="c-name">Your name</label><input id="c-name" autoComplete="name" value={f.name} placeholder={user?.name || ""} onChange={set("name")} maxLength={100} /></div>
        <div className="field"><label htmlFor="c-email">Email</label><input id="c-email" type="email" autoComplete="email" value={f.email} placeholder={user?.email || ""} onChange={set("email")} /></div>
      </div>
      <div className="two">
        <div className="field"><label htmlFor="c-phone">Phone (optional)</label><input id="c-phone" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} maxLength={20} /></div>
        <div className="field"><label htmlFor="c-topic">Topic</label>
          <select id="c-topic" value={f.topic} onChange={set("topic")}>{CONTACT_TOPICS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </div>
      </div>
      <div className="field"><label htmlFor="c-msg">Message</label><textarea id="c-msg" value={f.message} onChange={set("message")} maxLength={3000} /></div>
      <div className="hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} /></label></div>
      {err ? <p className="form-error" role="alert">{err}</p> : null}
      <button type="submit" className="btn btn-primary" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Send message"}</button>
    </form>
  );
}
