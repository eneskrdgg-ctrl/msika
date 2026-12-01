"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/client";
import { getPB } from "@/lib/pb";
import { HIDDEN } from "@/lib/contactMask";

/**
 * Everyone can read the description. Visitors get a copy with phone numbers, emails and
 * WhatsApp links hidden; signed-in members load the full text from listing_details.
 */
export default function MemberDescription({ listingId, publicText = "", masked = false }) {
  const { user, ready } = useAuth();
  const [text, setText] = useState(null);
  useEffect(() => {
    if (!user) return;
    getPB().collection("listing_details").getOne(listingId, { fields: "description" })
      .then((r) => setText(r.description || ""))
      .catch(() => setText(publicText));
  }, [user, listingId, publicText]);

  if (ready && user && text !== null) {
    return text ? <p className="desc">{text}</p> : <p className="small muted">The seller didn't add a description.</p>;
  }
  if (!publicText) return <p className="small muted">The seller didn't add a description.</p>;
  const next = encodeURIComponent("/listing/" + listingId);
  const parts = publicText.split(HIDDEN);
  return (
    <>
      <p className="desc">
        {parts.map((p, i) => (
          <span key={i}>{p}{i < parts.length - 1 ? <Link className="masked" href={`/signin?mode=signup&next=${next}`}>contact hidden — join free to see</Link> : null}</span>
        ))}
      </p>
      {masked && ready && !user ? (
        <p className="locked small">
          <span>Contact details are for members. <Link href={`/signin?mode=signup&next=${next}`}>Join free</Link> or <Link href={`/signin?mode=signin&next=${next}`}>sign in</Link> to see them.</span>
        </p>
      ) : null}
    </>
  );
}
