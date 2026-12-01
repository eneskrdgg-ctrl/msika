"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth, toast } from "@/lib/client";
import { getPB, errorMessage } from "@/lib/pb";

export default function ReviewForm({ sellerId, sellerName }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [can, setCan] = useState(null);
  const [mine, setMine] = useState(null);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user || user.id === sellerId) { setCan(false); return; }
    const pb = getPB();
    Promise.all([
      pb.collection("conversations").getList(1, 1, { filter: pb.filter("buyer = {:me} && seller = {:s}", { me: user.id, s: sellerId }), fields: "id" }),
      pb.collection("reviews").getList(1, 1, { filter: pb.filter("reviewer = {:me} && seller = {:s}", { me: user.id, s: sellerId }) }),
    ]).then(([c, r]) => {
      setCan(c.totalItems > 0);
      if (r.items[0]) { setMine(r.items[0]); setRating(r.items[0].rating); setText(r.items[0].text || ""); }
    }).catch(() => setCan(false));
  }, [user, sellerId]);

  if (!ready || can === null) return null;
  if (!user) return <p className="small muted" id="review"><Link href={`/signin?next=/seller/${sellerId}`}>Sign in</Link> to rate this seller after you've chatted with them.</p>;
  if (user.id === sellerId) return null;
  if (!can) return <p className="small muted" id="review">You can rate {sellerName} after you've messaged them about an item.</p>;

  async function submit(e) {
    e.preventDefault();
    if (!rating) { toast("Choose 1 to 5 stars"); return; }
    setBusy(true);
    const pb = getPB();
    try {
      if (mine) await pb.collection("reviews").update(mine.id, { rating, text: text.trim() });
      else setMine(await pb.collection("reviews").create({ seller: sellerId, reviewer: user.id, rating, text: text.trim() }));
      toast("Thanks for your review");
      router.refresh();
    } catch (ex) { toast(errorMessage(ex, "Couldn't save your review.")); }
    finally { setBusy(false); }
  }
  return (
    <form className="card stack" id="review" onSubmit={submit}>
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
