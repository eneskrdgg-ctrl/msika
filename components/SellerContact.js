"use client";
import Link from "next/link";
import { useAuth } from "@/lib/client";

/** Seller page: guests are asked to join; members contact the seller through "Message seller" on a listing. */
export default function SellerContact({ sellerId }) {
  const { user, ready } = useAuth();
  if (!ready || user) return null;
  return <Link className="btn" href={`/signin?mode=signup&next=/seller/${sellerId}`}>Join free to contact</Link>;
}
