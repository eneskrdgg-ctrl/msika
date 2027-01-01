"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth, toast, copyText, viewerId, usePhone } from "@/lib/client";
import { canGoLive } from "./AccountType";
import MemberGate from "./MemberGate";
import { getPB, errorMessage } from "@/lib/pb";
import { telLink, prettyPhone, firstName, REPORT_REASONS, SITE_URL, pbDate, daysLeft, parseDate, RENEW_AFTER_HOURS } from "@/lib/labels";
import { openConversation } from "@/lib/chat";
import FavButton from "./FavButton";
import { PhoneIcon, ShareIcon, FlagIcon } from "./Icons";

export default function ListingActions({ listing, seller }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const isMine = ready && user && user.id === listing.seller;
  const url = `${SITE_URL}/listing/${listing.id}`;
  const numRef = useRef(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [opening, setOpening] = useState(false);
  const sellerPhone = usePhone(ready && user && seller && user.id !== seller.id ? seller.id : null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const k = "msika:recent";
      const ids = JSON.parse(localStorage.getItem(k) || "[]").filter((x) => x !== listing.id);
      localStorage.setItem(k, JSON.stringify([listing.id, ...ids].slice(0, 20)));
    } catch {}
  }, [listing.id]);

  useEffect(() => {
    const v = viewerId();
    if (!v) return;
    try {
      const key = "msika:viewed:" + listing.id;
      if (localStorage.getItem(key)) return;
      getPB().collection("listing_views").create({ listing: listing.id, viewer: v }).then(() => localStorage.setItem(key, "1")).catch((e) => {
        if (e && e.status === 400) localStorage.setItem(key, "1");
      });
    } catch {}
  }, [listing.id]);

  if (isMine) {
    // Private sellers mark a one-off item sold; shops keep stock, so they switch it out of stock and back.
    const stock = !!listing.stock;
    const off = stock ? listing.status === "out_of_stock" : listing.status === "sold";
    const next = off ? "active" : stock ? "out_of_stock" : "sold";
    return (
      <div className="stack">
        <p className="small muted">This is your listing.{listing.pending ? " It's waiting for approval and isn't public yet." : stock ? (off ? " It's marked out of stock and hidden from search." : " Shop stock stays up until you mark it out of stock.") : daysLeft(listing) > 0 ? ` It stays up for ${daysLeft(listing)} more ${daysLeft(listing) === 1 ? "day" : "days"}.` : " It has expired — renew it to show it again."}</p>
        <div className="row">
          <Link className="btn" href={`/sell/${listing.id}/edit`}>Edit</Link>
          <RenewButton listing={listing} onDone={() => router.refresh()} />
          <button type="button" className="btn" disabled={busy} onClick={async () => {
            if (next === "active" && !stock && daysLeft(listing) > 0 && !(await canGoLive(user))) return;
            setBusy(true);
            try {
              await getPB().collection("listings").update(listing.id, { status: next });
              toast(next === "active" ? (stock ? "Back in stock" : "Marked as available") : stock ? "Marked out of stock" : "Marked as sold");
              router.refresh();
            } catch (e) { toast(errorMessage(e)); } finally { setBusy(false); }
          }}>{stock ? (off ? "Back in stock" : "Mark out of stock") : off ? "Mark as available" : "Mark as sold"}</button>
          {confirmDel ? (
            <>
              <button type="button" className="btn btn-danger" disabled={busy} onClick={async () => {
                setBusy(true);
                try { await getPB().collection("listings").delete(listing.id); toast("Listing deleted"); router.push("/account"); }
                catch (e) { toast(errorMessage(e)); setBusy(false); }
              }}>Yes, delete it</button>
              <button type="button" className="btn btn-ghost" onClick={() => setConfirmDel(false)}>Keep it</button>
            </>
          ) : (
            <button type="button" className="btn btn-danger" onClick={() => setConfirmDel(true)}>Delete</button>
          )}
        </div>
      </div>
    );
  }

  const phone = sellerPhone;
  const expired = daysLeft(listing) <= 0;
  const tel = phone ? telLink(phone) : null;

  async function share() {
    if (navigator.share) {
      try { await navigator.share({ title: listing.title, text: listing.title + " on Msika", url }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    }
    const ok = await copyText(url);
    toast(ok ? "Link copied" : url);
  }

  return (
    <div className="stack">
      {!ready ? null : !user ? (
        listing.status === "sold" || expired ? null : <MemberGate next={`/listing/${listing.id}`} what="the seller's phone number and chat with them" />
      ) : (
        <>
      {listing.status === "sold" || expired ? null : (
        <button type="button" className="btn btn-primary btn-block" disabled={opening} onClick={async () => {
          if (!user) { toast("Sign in to message the seller"); router.push("/signin?next=" + encodeURIComponent(`/listing/${listing.id}`)); return; }
          setOpening(true);
          try { const cid = await openConversation(listing, user.id); router.push(`/messages/${cid}`); }
          catch (e) { if (e && e.status === 400 && !user.verified && !user.phone_verified) { router.push("/verify"); return; } toast(errorMessage(e, "Couldn't open the chat. Try again.")); setOpening(false); }
        }}>{opening ? "Opening chat…" : "Message seller"}</button>
      )}
      {listing.status === "sold" || expired || !phone || !tel ? null : (
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span className="phone" ref={numRef}>{prettyPhone(phone)}</span>
          <div className="row">
            <a className="btn btn-sm" href={tel}><PhoneIcon /> Call</a>
            <button type="button" className="btn btn-sm" onClick={async () => {
              const ok = await copyText(prettyPhone(phone), () => {
                const r = document.createRange(); r.selectNodeContents(numRef.current); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
              });
              toast(ok ? "Number copied" : "Number selected — copy it from here");
            }}>Copy number</button>
          </div>
        </div>
      )}
        </>
      )}
      <div className="row">
        <FavButton listingId={listing.id} />
        <button type="button" className="btn" onClick={share}><ShareIcon /> Share</button>
        <ReportButton listingId={listing.id} userId={user && user.id} />
      </div>
    </div>
  );
}

function ReportButton({ listingId, userId }) {
  const ref = useRef(null);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [hp, setHp] = useState("");
  const [state, setState] = useState("idle");
  const [err, setErr] = useState("");
  async function send(e) {
    e.preventDefault();
    if (!reason) { setErr("Choose a reason."); return; }
    setState("busy"); setErr("");
    try {
      const body = { listing: listingId, reason, details: details.trim(), website: hp };
      if (userId) body.reporter = userId;
      await getPB().collection("reports").create(body);
      setState("done");
    } catch (ex) {
      setErr(errorMessage(ex, "Could not send. Try again in a moment."));
      setState("idle");
    }
  }
  return (
    <>
      <button type="button" className="btn btn-ghost" onClick={() => { setState("idle"); ref.current.showModal(); }}><FlagIcon /> Report</button>
      <dialog className="sheet" ref={ref} aria-labelledby="rep-h" aria-modal="true">
        <div className="sheet-head"><h2 id="rep-h" style={{ fontSize: "var(--text-h3)" }}>Report this listing</h2><button type="button" className="close" aria-label="Close" onClick={() => ref.current.close()}>×</button></div>
        <div className="sheet-body">
          {state === "done" ? (
            <>
              <p className="form-ok">Thanks. We'll take a look.</p>
              <button type="button" className="btn" onClick={() => ref.current.close()}>Close</button>
            </>
          ) : (
            <form className="stack" onSubmit={send}>
              <p className="muted">Tell us what's wrong. We check every report.</p>
              <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, gap: 0 }}>
                <legend className="sr-only">Reason</legend>
                {REPORT_REASONS.map(([v, l]) => (
                  <label key={v} className="check"><input type="radio" name="reason" value={v} checked={reason === v} onChange={() => setReason(v)} /> {l}</label>
                ))}
              </fieldset>
              <div className="field">
                <label htmlFor="rep-d">Details (optional)</label>
                <textarea id="rep-d" maxLength={1000} value={details} onChange={(e) => setDetails(e.target.value)} />
              </div>
              <div className="hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label></div>
              {err ? <p className="form-error" role="alert">{err}</p> : null}
              <button type="submit" className="btn btn-primary" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Send report"}</button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}

export function RenewButton({ listing, onDone, small }) {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const last = parseDate(listing.refreshed_at) || parseDate(listing.created);
  const waitMs = last + RENEW_AFTER_HOURS * 3600000 - Date.now();
  const can = waitMs <= 0;
  const left = daysLeft(listing);
  return (
    <button type="button" className={"btn" + (small ? " btn-sm" : "")} disabled={busy || !can}
      title={can ? "Move to the top and keep it up for another 60 days" : "You can renew once a day"}
      onClick={async () => {
        // Bringing an expired item back counts against a private seller's live-listing limit.
        if (left <= 0 && listing.status === "active" && !listing.stock && !(await canGoLive(user))) return;
        setBusy(true);
        try {
          await getPB().collection("listings").update(listing.id, { refreshed_at: pbDate(Date.now() - 2000) });
          toast(left <= 0 ? "Listing is live again" : "Moved to the top");
          onDone && onDone();
        } catch (e) { toast(errorMessage(e)); }
        finally { setBusy(false); }
      }}>
      {left <= 0 ? "Renew" : can ? "Move to top" : `Renew in ${Math.ceil(waitMs / 3600000)} h`}
    </button>
  );
}
