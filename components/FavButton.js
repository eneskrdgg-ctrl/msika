"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFavourites, toggleFavourite, toast } from "@/lib/client";
import { errorMessage } from "@/lib/pb";
import { HeartIcon } from "./Icons";

export default function FavButton({ listingId, compact = false }) {
  const { user, map } = useFavourites();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [pop, setPop] = useState(0);
  const saved = map.has(listingId);
  async function onClick(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast("Sign in to save items");
      router.push("/signin?next=" + encodeURIComponent(window.location.pathname + window.location.search));
      return;
    }
    if (user.id && busy) return;
    setBusy(true);
    try {
      const now = await toggleFavourite(user.id, listingId);
      if (now) setPop((x) => x + 1);
      toast(now ? "Saved" : "Removed from saved");
    } catch (err) {
      toast(errorMessage(err, "Couldn't save. Try again."));
    } finally {
      setBusy(false);
    }
  }
  if (compact) {
    return (
      <button type="button" className="icon-btn" onClick={onClick} aria-pressed={saved} aria-label={saved ? "Remove from saved" : "Save item"}>
        <span key={pop} className={pop ? "heart-pop" : undefined} style={{ display: "inline-grid" }}><HeartIcon filled={saved} /></span>
      </button>
    );
  }
  return (
    <button type="button" className="btn" onClick={onClick} aria-pressed={saved} disabled={busy}>
      <span key={pop} className={pop ? "heart-pop" : undefined} style={{ display: "inline-grid" }}><HeartIcon filled={saved} style={{ color: "var(--color-accent-1)" }} /></span> {saved ? "Saved" : "Save"}
    </button>
  );
}
