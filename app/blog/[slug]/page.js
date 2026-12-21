import Link from "next/link";
import { notFound } from "next/navigation";
import { getPB, photoURL, withRetry } from "@/lib/pb";
import { sanitizeHtml } from "@/lib/sanitize";
import { SITE_URL } from "@/lib/labels";

export const dynamic = "force-dynamic";

async function load(slug) {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  const pb = getPB();
  try { return await withRetry(() => pb.collection("posts").getFirstListItem(pb.filter("slug = {:s} && published = true", { s: slug }))); }
  catch { return null; }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await load(slug);
  if (!p) return { title: "Post not found" };
  return { title: p.title.length > 52 ? { absolute: p.title } : p.title, description: p.excerpt || undefined, alternates: { canonical: `${SITE_URL}/blog/${p.slug}` }, openGraph: { type: "article", title: p.title, description: p.excerpt || undefined, images: p.cover ? [{ url: photoURL(p, p.cover, "800x0") }] : undefined } };
}

export default async function Post({ params }) {
  const { slug } = await params;
  const p = await load(slug);
  if (!p) notFound();
  const when = new Date(String(p.created).replace(" ", "T"));
  const ld = {
    "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt || undefined,
    datePublished: when.toISOString(), dateModified: new Date(String(p.updated).replace(" ", "T")).toISOString(),
    mainEntityOfPage: `${SITE_URL}/blog/${p.slug}`, image: p.cover ? [photoURL(p, p.cover, "800x0")] : [`${SITE_URL}/opengraph-image`],
    author: { "@type": "Organization", name: "Msika", url: SITE_URL },
    publisher: { "@type": "Organization", name: "Msika", logo: { "@type": "ImageObject", url: `${SITE_URL}/mail/logo.png` } },
  };
  return (
    <div className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <article className="prose">
        <p className="small"><Link href="/blog">← Blog</Link></p>
        <h1>{p.title}</h1>
        <p className="small muted">The Msika team · {when.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
        {p.cover ? <img src={photoURL(p, p.cover, "800x0")} alt={p.title} style={{ borderRadius: "var(--radius-card)" }} /> : null}
        <div className="post-body" dangerouslySetInnerHTML={{ __html: sanitizeHtml(p.body) }} />
        <p className="small muted">Browse <Link href="/for-sale/zambia">everything for sale in Zambia</Link> · <Link href="/for-sale/lusaka">Lusaka</Link> · <Link href="/for-sale/kitwe">Kitwe</Link> · <Link href="/for-sale/ndola">Ndola</Link></p>
      </article>
    </div>
  );
}
