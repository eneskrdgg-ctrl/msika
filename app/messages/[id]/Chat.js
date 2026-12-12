"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth, toast } from "@/lib/client";
import { getPB, photoURL, errorMessage } from "@/lib/pb";
import { otherParty, refreshUnread } from "@/lib/chat";
import { pbDate, priceText, parseDate } from "@/lib/labels";
import { Avatar } from "@/components/Chrome";
import ReviewForm from "@/components/ReviewForm";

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
          if (rec.sender !== user.id) {
            markRead();
            pb.collection("conversations").getOne(id, { expand: "listing,buyer,seller" }).then((c2) => { if (alive) { conv0.current = c2; setConv(c2); } }).catch(() => {});
          }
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

  async function post(data, preview) {
    const pb = getPB();
    const m = await pb.collection("chat_messages").create({ conversation: id, sender: user.id, ...data });
    setMsgs((x) => (x.some((y) => y.id === m.id) ? x : [...x, m]));
    const mine = conv.buyer === user.id ? "buyer_read_at" : "seller_read_at";
    pb.collection("conversations").update(id, { last_text: preview.slice(0, 200), last_sender: user.id, last_at: pbDate(), [mine]: pbDate() })
      .then(() => fetch("/server/notify", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + pb.authStore.token }, body: JSON.stringify({ conversation: id }) }))
      .catch(() => {});
  }

  function failed(ex) {
    if (ex && ex.status === 400 && !user.verified && !user.phone_verified) { window.location.href = "/verify"; return; }
    toast(ex && ex.status === 429 ? "You're sending a lot of messages. Wait a minute." : errorMessage(ex, "Couldn't send. Try again."));
  }

  async function send(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    try {
      await post({ body: body.slice(0, 2000) }, body);
      setText("");
    } catch (ex) {
      failed(ex);
    } finally {
      setBusy(false);
    }
  }

  async function confirmSale() {
    const buyerName = (conv.expand && conv.expand.buyer && conv.expand.buyer.name) || "this buyer";
    if (!window.confirm(`Confirm that you sold this item to ${buyerName}? They will then be able to rate you.`)) return;
    setBusy(true);
    try {
      const c2 = await getPB().collection("conversations").update(id, { sold_at: pbDate() }, { expand: "listing,buyer,seller" });
      setConv(c2);
      await post({ body: "✅ I confirmed the sale. Thank you for buying! You can now rate me here in the chat." }, "✅ Sale confirmed");
      toast("Sale confirmed");
    } catch (ex) { toast(errorMessage(ex, "Couldn't confirm. Try again.")); }
    finally { setBusy(false); }
  }

  function shareLocation() {
    if (!navigator.geolocation) { toast("Your phone can't share its location here."); return; }
    toast("Finding your location…");
    navigator.geolocation.getCurrentPosition(async (pos) => {
      setBusy(true);
      try {
        await post({ body: "", lat: Number(pos.coords.latitude.toFixed(5)), lng: Number(pos.coords.longitude.toFixed(5)) }, "📍 Location");
      } catch (ex) { failed(ex); } finally { setBusy(false); }
    }, () => toast("Allow location access to share where you are."), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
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
            {m.lat || m.lng ? (
              <a className="chat-loc" href={`https://www.google.com/maps?q=${m.lat},${m.lng}`} target="_blank" rel="noopener">
                <span className="pin" aria-hidden="true">📍</span><span><strong>Shared location</strong><span className="small">Open in Maps</span></span>
              </a>
            ) : null}
            {m.body ? <p>{m.body}</p> : null}
            <span className="t">{timeOf(m.created)}</span>
          </div>
        ))}
        {conv && !iAmBuyer && !conv.sold_at && msgs.some((m) => m.sender === conv.buyer) ? (
          <div className="chat-sale">
            <p className="small muted">Did you sell the item to {other.name || "this buyer"}?</p>
            <button type="button" className="btn btn-sm" onClick={confirmSale} disabled={busy}>✓ Confirm sale</button>
          </div>
        ) : null}
        {conv && !iAmBuyer && conv.sold_at ? <p className="small muted" style={{ textAlign: "center" }}>✓ You confirmed this sale. {other.name || "The buyer"} can now rate you.</p> : null}
        {conv && iAmBuyer && conv.sold_at && other ? <ReviewForm sellerId={other.id} sellerName={(other.name || "the seller").split(" ")[0]} conversationId={conv.id} compact /> : null}
        {conv && iAmBuyer && !conv.sold_at && msgs.length > 1 ? (
          <p className="small muted" style={{ textAlign: "center" }}>Bought it? Once {other.name || "the seller"} confirms the sale here, you can rate them.</p>
        ) : null}
        <div ref={end} />
      </div>

      <form className="chat-form" onSubmit={send}>
        <div className="chat-row">
          <button type="button" className="btn btn-ghost chat-clip" aria-label="Share my location" title="Share my location" onClick={shareLocation} disabled={busy}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" /><circle cx="12" cy="9" r="2.5" /></svg>
          </button>
          <label htmlFor="chat-input" className="sr-only">Message</label>
          <textarea id="chat-input" rows={1} value={text} maxLength={2000} placeholder="Write a message…" onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(min-width: 768px)").matches) { e.preventDefault(); send(e); } }} />
          <button type="submit" className="btn btn-primary" disabled={busy || !text.trim()}>Send</button>
        </div>
      </form>
    </div>
  );
}
