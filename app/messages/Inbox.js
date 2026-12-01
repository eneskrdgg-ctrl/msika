"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/client";
import { getPB, photoURL, errorMessage } from "@/lib/pb";
import { isUnread, otherParty } from "@/lib/chat";
import { ago, priceText } from "@/lib/labels";
import { Avatar } from "@/components/Chrome";

export default function Inbox() {
  const { user, ready } = useAuth();
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!user) return;
    const pb = getPB();
    let alive = true;
    const load = () => pb.collection("conversations").getList(1, 100, {
      sort: "-last_at,-created",
      expand: "listing,buyer,seller",
    }).then((r) => { if (alive) setRows(r.items); }).catch((e) => alive && setErr(errorMessage(e)));
    load();
    let unsub = null;
    pb.collection("conversations").subscribe("*", load).then((u) => { unsub = u; }).catch(() => {});
    return () => { alive = false; if (unsub) unsub(); };
  }, [user]);

  if (!ready) return null;
  if (!user) {
    return (
      <div className="narrow card stack" style={{ textAlign: "center", alignItems: "center" }}>
        <h1 style={{ fontSize: "var(--text-h2)" }}>Sign in to see your messages.</h1>
        <Link className="btn btn-primary" href="/signin?next=/messages">Sign in or join</Link>
      </div>
    );
  }
  return (
    <div className="stack" style={{ paddingTop: "var(--space-3)" }}>
      <h1 style={{ fontSize: "var(--text-h2)" }}>Messages</h1>
      {err ? <p className="form-error" role="alert">{err}</p> : null}
      {rows === null && !err ? <div className="mine">{[0, 1, 2].map((i) => <div key={i} className="skel" style={{ aspectRatio: "auto", height: 80 }} />)}</div> : null}
      {rows && rows.length === 0 ? (
        <div className="empty">
          <h2>No messages yet.</h2>
          <p>When you message a seller, or a buyer messages you, the chat shows up here.</p>
          <Link className="btn btn-primary" href="/">Browse listings</Link>
        </div>
      ) : null}
      <ul className="inbox">
        {(rows || []).map((c) => {
          const other = otherParty(c, user.id);
          const l = c.expand && c.expand.listing;
          const unread = isUnread(c, user.id);
          return (
            <li key={c.id}>
              <Link href={`/messages/${c.id}`} className={"inbox-row" + (unread ? " unread" : "")}>
                <Avatar user={other} size="lg" />
                <span className="who">
                  <span className="name">{other?.name || "Msika user"}{unread ? <span className="dot" aria-label="Unread" /> : null}</span>
                  <span className="small muted ellipsis">{l ? `${l.title} · ${priceText(l)}` : "Listing removed"}</span>
                  <span className="small ellipsis">{c.last_sender === user.id ? "You: " : ""}{c.last_text || "No messages yet"}</span>
                </span>
                <span className="small muted when">{c.last_at ? ago(c.last_at) : ""}</span>
                {l && l.photos && l.photos[0] ? <img className="thumb" src={photoURL(l, l.photos[0], "400x400")} alt="" /> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
