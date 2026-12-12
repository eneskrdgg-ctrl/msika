"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth, toast } from "@/lib/client";
import { getPB, errorMessage } from "@/lib/pb";

/**
 * A buyer can rate a seller only after the seller has confirmed, in their chat, that they sold the buyer an item.
 * One review per buyer and seller; a later confirmed sale lets the buyer update it.
 * Pass conversationId to rate for that sale (inside the chat); without it the latest confirmed sale is used.
 */
export default function ReviewForm({ sellerId, sellerName, conversationId, compact = false }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [sale, setSale] = useState(undefined);
  const [mine, setMine] = useState(null);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user || user.id === sellerId) { setSale(null); return; }
    const pb = getPB();
    const convFilter = conversationId
      ? pb.filter("id = {:c} && buyer = {:me} && seller = {:s} && sold_at != ''", { c: conversationId, me: user.id, s: sellerId })
      : pb.filter("buyer = {:me} && seller = {:s} && sold_at != ''", { me: user.id, s: sellerId });
    Promise.all([
      pb.collection("conversations").getList(1, 1, { filter: convFilter, sort: "-sold_at", fields: "id,sold_at" }),
      pb.collection("reviews").getList(1, 1, { filter: pb.filter("reviewer = {:me} && seller = {:s}", { me: user.id, s: sellerId }) }),
    ]).then(([c, r]) => {
      setSale(c.items[0] || null);
      if (r.items[0]) { setMine(r.items[0]); setRating(r.items[0].rating); setText(r.items[0].text || ""); }
    }).catch(() => setSale(null));
  }, [user, sellerId, conversationId]);

  if (!ready || sale === undefined) return null;
  if (!user) return compact ? null : <p className="small muted" id="review"><Link href={`/signin?next=/seller/${sellerId}`}>Sign in</Link> to rate this seller after buying from them.</p>;
  if (user.id === sellerId) return null;
  if (!sale) return compact ? null : <p className="small muted" id="review">You can rate {sellerName} after they confirm in chat that they sold you an item.</p>;

  async function submit(e) {
    e.preventDefault();
    if (!rating) { toast("Choose 1 to 5 stars"); return; }
    setBusy(true);
    const pb = getPB();
    try {
      if (mine) setMine(await pb.collection("reviews").update(mine.id, { rating, text: text.trim(), conversation: sale.id }));
      else setMine(await pb.collection("reviews").create({ seller: sellerId, reviewer: user.id, conversation: sale.id, rating, text: text.trim() }));
      toast("Thanks for your review");
      router.refresh();
    } catch (ex) { toast(errorMessage(ex, "Couldn't save your review.")); }
    finally { setBusy(false); }
  }
  return (
    <form className={"card stack" + (compact ? " chat-review" : "")} id="review" onSubmit={submit}>
      <h3 style={{ fontSize: "var(--text-body)" }}>{mine ? "Your review" : `Rate ${sellerName}`}</h3>
      <div className="star-pick" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i} star${i > 1 ? "s" : ""}`} className={i <= rating ? "on" : ""} onClick={() => setRating(i)}>★</button>
        ))}
      </div>
      <div className="field">
        <label htmlFor="rv-text">What was it like? (optional)</label>
        <textarea id="rv-text" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Was the item as described? Were they on time?" />
      </div>
      <button type="submit" className="btn btn-primary" disabled={busy}>{mine ? "Update review" : "Post review"}</button>
    </form>
  );
}
