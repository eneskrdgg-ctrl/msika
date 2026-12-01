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
  return { title: p.title, description: p.excerpt || undefined, alternates: { canonical: `${SITE_URL}/blog/${p.slug}` }, openGraph: { title: p.title, description: p.excerpt || undefined, images: p.cover ? [{ url: photoURL(p, p.cover, "800x0") }] : undefined } };
}

export default async function Post({ params }) {
  const { slug } = await params;
  const p = await load(slug);
  if (!p) notFound();
  return (
    <div className="wrap">
      <article className="prose">
        <p className="small"><Link href="/blog">← Blog</Link></p>
        <h1>{p.title}</h1>
        {p.cover ? <img src={photoURL(p, p.cover, "800x0")} alt="" style={{ borderRadius: "var(--radius-card)" }} /> : null}
        <div className="post-body" dangerouslySetInnerHTML={{ __html: sanitizeHtml(p.body) }} />
      </article>
    </div>
  );
}
