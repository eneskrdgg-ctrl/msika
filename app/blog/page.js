import Link from "next/link";
import { getPB, photoURL, withRetry } from "@/lib/pb";
import { ago } from "@/lib/labels";

export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/blog" }, title: "Msika blog", description: "Tips for buying and selling second-hand in Zambia, and news from Msika." };

export default async function Blog() {
  const pb = getPB();
  const r = await withRetry(() => pb.collection("posts").getList(1, 30, { filter: "published = true", sort: "-created", fields: "id,collectionId,collectionName,title,slug,excerpt,cover,created" })).catch(() => null);
  if (!r) {
    return <div className="wrap"><div className="empty" role="alert" style={{ marginTop: "var(--space-4)" }}><h1 style={{ fontSize: "var(--text-h2)" }}>The blog is waking up</h1><p>We couldn't load posts just now. Refresh in a few seconds.</p><Link className="btn" href="/blog">Try again</Link></div></div>;
  }
  return (
    <div className="wrap">
      <div className="stack" style={{ paddingTop: "var(--space-3)" }}>
        <h1 style={{ fontSize: "var(--text-h2)" }}>Msika blog</h1>
        <p className="muted">Tips for buying and selling, and news from Msika.</p>
        {r.items.length ? (
          <div className="posts">
            {r.items.map((p) => (
              <Link key={p.id} href={`/blog/${p.slug}`} className="post-card">
                {p.cover ? <img src={photoURL(p, p.cover, "400x300")} alt="" loading="lazy" /> : <div className="ph-logo" aria-hidden="true"><img src="/logo-mark.svg" alt="" /></div>}
                <div className="stack" style={{ gap: "var(--space-half)", padding: "var(--space-2)" }}>
                  <h2 style={{ fontSize: "var(--text-h3)" }}>{p.title}</h2>
                  {p.excerpt ? <p className="muted small">{p.excerpt}</p> : null}
                  <span className="small muted">{ago(p.created)}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty"><h2>No posts yet.</h2><p>Check back soon for tips on buying and selling safely.</p><Link className="btn" href="/safety">Read our safety tips</Link></div>
        )}
      </div>
    </div>
  );
}
