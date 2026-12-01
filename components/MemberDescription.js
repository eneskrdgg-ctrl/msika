"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/client";
import { getPB } from "@/lib/pb";

/** The description is stored in listing_details, which only signed-in members can read. */
export default function MemberDescription({ listingId }) {
  const { user, ready } = useAuth();
  const [text, setText] = useState(null);
  useEffect(() => {
    if (!user) return;
    getPB().collection("listing_details").getOne(listingId, { fields: "description" })
      .then((r) => setText(r.description || ""))
      .catch(() => setText(""));
  }, [user, listingId]);
  if (!ready) return null;
  if (!user) {
    return (
      <div className="locked">
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 1 1 6 0v3H9Z" /></svg>
        <span>The full description is for members. <Link href={`/signin?mode=signup&next=${encodeURIComponent("/listing/" + listingId)}`}>Join free</Link> or <Link href={`/signin?mode=signin&next=${encodeURIComponent("/listing/" + listingId)}`}>sign in</Link> to read it.</span>
      </div>
    );
  }
  if (text === null) return <p className="small muted">Loading description…</p>;
  if (!text) return <p className="small muted">The seller didn't add a description.</p>;
  return <p className="desc">{text}</p>;
}
