import { SITE_URL } from "@/lib/labels";
export default function robots() {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/account", "/saved", "/signin", "/sell/", "/messages", "/forgot", "/server/", "/admin", "/verify"] }], sitemap: `${SITE_URL}/sitemap.xml` };
}
