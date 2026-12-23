import { SITE_URL } from "@/lib/labels";
export default function robots() {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/account", "/saved", "/signin", "/sell$", "/sell/", "/sell?", "/messages", "/forgot", "/server/", "/admin", "/verify", "/reset", "/verify-email"] }], sitemap: `${SITE_URL}/sitemap.xml` };
}
