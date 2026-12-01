"use client";
import Link from "next/link";
import { useAuth, usePhone } from "@/lib/client";
import { waLink, SITE_URL } from "@/lib/labels";
import { WhatsAppIcon } from "./Icons";

export default function SellerContact({ sellerId, name }) {
  const { user, ready } = useAuth();
  const phone = usePhone(ready && user && user.id !== sellerId ? sellerId : null);
  if (!ready || (user && user.id === sellerId)) return null;
  if (!user) return <Link className="btn" href={`/signin?mode=signup&next=/seller/${sellerId}`}>Join free to contact</Link>;
  const wa = phone ? waLink(phone, `Hi ${name.split(" ")[0]}, I found you on Msika. ${SITE_URL}/seller/${sellerId}`) : null;
  return wa ? <a className="btn btn-primary" href={wa} target="_blank" rel="noopener"><WhatsAppIcon /> WhatsApp</a> : null;
}
