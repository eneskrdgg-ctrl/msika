"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth, toast } from "@/lib/client";
import { getPB, photoURL, errorMessage } from "@/lib/pb";
import { otherParty, refreshUnread } from "@/lib/chat";
import { pbDate, priceText, parseDate } from "@/lib/labels";
import { Avatar } from "@/components/Chrome";

function timeOf(s) {
  const t = parseDate(s);
  if (!t) return "";
  const d = new Date(t);
  const today = new Date().toDateString() === d.toDateString();
  return today ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + " " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export default function Chat({ id }) {
  const { user, ready } = useAuth();
  const [conv, setConv] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [state, setState] = useState("loading");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);

  useEffect(() => {
    if (!user) return;
    const pb = getPB();
    let alive = true;
    let unsub = null;
    let poll = null;
    const markRead = () => {
      const field = conv0.current && conv0.current.buyer === user.id ? "buyer_read_at" : "seller_read_at";
      pb.collection("conversations").update(id, { [field]: pbDate() }).then(() => refreshUnread(user.id)).catch(() => {});
    };
    const conv0 = { current: null };
    (async () => {
      try {
        const c = await pb.collection("conversations").getOne(id, { expand: "listing,buyer,seller" });
        if (!alive) return;
        conv0.current = c;
        setConv(c);
        const list = await pb.collection("chat_messages").getList(1, 200, { filter: pb.filter("conversation = {:c}", { c: id }), sort: "-created" });
        if (!alive) return;
        setMsgs(list.items.reverse());
        setState("ready");
        markRead();
        const add = (rec) => {
          setMsgs((m) => (m.some((x) => x.id === rec.id) ? m : [...m, rec]));
          if (rec.sender !== user.id) markRead();
        };
        try {
          unsub = await pb.collection("chat_messages").subscribe("*", (e) => {
            if (e.action === "create" && e.record.conversation === id) add(e.record);
          }, { filter: pb.filter("conversation = {:c}", { c: id }) });
        } catch {
          // No live connection (some networks block it): check for new messages every 8 seconds.
          poll = setInterval(async () => {
            if (document.visibilityState !== "visible") return;
            try {
              const r = await pb.collection("chat_messages").getList(1, 50, { filter: pb.filter("conversation = {:c}", { c: id }), sort: "-created" });
              r.items.reverse().forEach(add);
            } catch {}
          }, 8000);
        }
      } catch (e) {
        if (alive) setState(e && e.status === 404 ? "missing" : "error");
      }
    })();
    return () => { alive = false; if (unsub) unsub(); if (poll) clearInterval(poll); };
  }, [user, id]);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs.length]);

  async function send(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    const pb = getPB();
    try {
      const m = await pb.collection("chat_messages").create({ conversation: id, sender: user.id, body: body.slice(0, 2000) });
      setMsgs((x) => (x.some((y) => y.id === m.id) ? x : [...x, m]));
      setText("");
      const mine = conv.buyer === user.id ? "buyer_read_at" : "seller_read_at";
      pb.collection("conversations").update(id, { last_text: body.slice(0, 200), last_sender: user.id, last_at: pbDate(), [mine]: pbDate() })
        .then(() => fetch("/server/notify", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + pb.authStore.token }, body: JSON.stringify({ conversation: id }) }))
        .catch(() => {});
    } catch (ex) {
      if (ex && ex.status === 400 && !user.verified && !user.phone_verified) { window.location.href = "/verify"; return; }
      toast(ex && ex.status === 429 ? "You're sending a lot of messages. Wait a minute." : errorMessage(ex, "Couldn't send. Try again."));
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return null;
  if (!user) {
    return (
      <div className="narrow card stack" style={{ textAlign: "center", alignItems: "center" }}>
        <h1 style={{ fontSize: "var(--text-h2)" }}>Sign in to see this chat.</h1>
        <Link className="btn btn-primary" href={`/signin?next=/messages/${id}`}>Sign in</Link>
      </div>
    );
  }
  if (state === "missing" || state === "error") {
    return (
      <div className="narrow empty">
        <h1 style={{ fontSize: "var(--text-h2)" }}>{state === "missing" ? "This chat isn't available." : "Couldn't load this chat."}</h1>
        <Link className="btn" href="/messages">Back to messages</Link>
      </div>
    );
  }
  const other = conv ? otherParty(conv, user.id) : null;
  const l = conv && conv.expand && conv.expand.listing;
  const iAmBuyer = conv && conv.buyer === user.id;

  return (
    <div className="chat">
      <div className="chat-head">
        <Link href="/messages" className="btn btn-ghost btn-sm" aria-label="Back to messages">←</Link>
        <Avatar user={other} />
        <div className="who">
          {other ? <Link href={`/seller/${other.id}`} className="name">{other.name || "Msika user"}</Link> : <span className="name">…</span>}
          {l ? <Link href={`/listing/${l.id}`} className="small muted ellipsis">{l.title} · {priceText(l)}</Link> : null}
        </div>
        {l && l.photos && l.photos[0] ? <img className="thumb" src={photoURL(l, l.photos[0], "400x400")} alt="" /> : null}
      </div>
      <div className="chat-body" aria-live="polite">
        {state === "loading" ? <p className="muted small">Loading…</p> : null}
        {state === "ready" && msgs.length === 0 ? (
          <p className="notice">Say hello and ask about the item. Agree where to meet — somewhere busy and public — and never send money before you've seen it.</p>
        ) : null}
        {msgs.map((m) => (
          <div key={m.id} className={"bubble" + (m.sender === user.id ? " me" : "")}>
            <p>{m.body}</p>
            <span className="t">{timeOf(m.created)}</span>
          </div>
        ))}
        {iAmBuyer && other && msgs.length > 1 ? (
        <p className="small muted" style={{ textAlign: "center" }}>Bought it? <Link href={`/seller/${other.id}#review`}>Rate {other.name || "the seller"}</Link></p>
      ) : null}
        <div ref={end} />
      </div>

      <form className="chat-form" onSubmit={send}>
        <label htmlFor="chat-input" className="sr-only">Message</label>
        <textarea id="chat-input" rows={1} value={text} maxLength={2000} placeholder="Write a message…" onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(min-width: 768px)").matches) { e.preventDefault(); send(e); } }} />
        <button type="submit" className="btn btn-primary" disabled={busy || !text.trim()}>Send</button>
      </form>
    </div>
  );
}
