"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth, toast } from "@/lib/client";
import { getPB, photoURL } from "@/lib/pb";
import { priceText, TOWN_LABEL, CATEGORY_LABEL, SUBCAT_LABEL, ago } from "@/lib/labels";

async function call(action, extra = {}) {
  const res = await fetch("/server/admin", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer " + getPB().authStore.token },
    body: JSON.stringify({ action, ...extra }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

const TABS = [["overview", "Overview"], ["pending", "Waiting approval"], ["reports", "Reports"], ["listings", "Listings"], ["users", "Members"], ["settings", "Settings"]];
const REASON = { scam: "Scam or fraud", prohibited: "Prohibited item", wrong_category: "Wrong category", already_sold: "Already sold", offensive: "Offensive", other: "Other" };

export default function Admin() {
  const { user, ready } = useAuth();
  const [tab, setTab] = useState("overview");
  if (!ready) return null;
  if (!user || !user.is_admin) {
    return (
      <div className="empty">
        <h1>Admins only</h1>
        <p>This page is for the Msika team.</p>
        <Link className="btn" href="/">Back to the market</Link>
      </div>
    );
  }
  return (
    <div className="stack admin" style={{ paddingBlock: "var(--space-3)" }}>
      <h1>Msika admin</h1>
      <div className="tabs admin-tabs" role="tablist">
        {TABS.map(([v, l]) => <button key={v} type="button" role="tab" aria-selected={tab === v} onClick={() => setTab(v)}>{l}</button>)}
      </div>
      {tab === "overview" ? <Overview go={setTab} /> : tab === "pending" ? <Listings mode="pending" /> : tab === "reports" ? <Reports />
        : tab === "listings" ? <Listings mode="listings" /> : tab === "users" ? <Users me={user.id} /> : <Settings />}
    </div>
  );
}

function Overview({ go }) {
  const [s, setS] = useState(null);
  useEffect(() => { call("stats").then(setS).catch((e) => toast(e.message)); }, []);
  if (!s) return <p className="muted">Loading…</p>;
  const box = (n, l, t) => (
    <button type="button" className="card stat" onClick={t ? () => go(t) : undefined} disabled={!t}>
      <strong>{n.toLocaleString("en-US")}</strong><span className="small muted">{l}</span>
    </button>
  );
  return (
    <div className="stat-grid">
      {box(s.active, "Live listings", "listings")}
      {box(s.pending, "Waiting approval", "pending")}
      {box(s.reports, "New reports", "reports")}
      {box(s.users, "Members", "users")}
      {box(s.sold, "Sold")}
      {box(s.hidden, "Hidden")}
      {s.sources && Object.keys(s.sources).length ? (
        <div className="card" style={{ gridColumn: "1 / -1" }}>
          <h2 style={{ fontSize: "var(--text-h3)", marginBottom: 8 }}>Where members come from</h2>
          <table className="src-table">
            <thead><tr><th>Channel</th><th>Members</th><th>Last 30 days</th><th>Listings</th></tr></thead>
            <tbody>
              {Object.entries(s.sources).sort((a, b) => b[1].members - a[1].members).map(([k, v]) => (
                <tr key={k}><td>{k}</td><td>{v.members}</td><td>{v.recent}</td><td>{v.listings}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="small muted" style={{ marginTop: 8 }}>Add ?ref=name to links you share, e.g. getmsika.com/start?ref=tiktok. "unknown" = joined before tracking began.</p>
        </div>
      ) : null}
    </div>
  );
}

function Search({ onSearch, placeholder }) {
  const [q, setQ] = useState("");
  return (
    <form className="admin-search" onSubmit={(e) => { e.preventDefault(); onSearch(q); }}>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      <button className="btn btn-sm" type="submit">Search</button>
    </form>
  );
}

function Listings({ mode }) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [res, setRes] = useState(null);
  const load = useCallback(() => {
    call(mode, { q, page }).then(setRes).catch((e) => toast(e.message));
  }, [mode, q, page]);
  useEffect(() => { load(); }, [load]);
  async function upd(id, data, msg) {
    try {
      const r = await call("updateListing", { id, data });
      setRes((x) => ({ ...x, items: mode === "pending" && data.pending === false ? x.items.filter((i) => i.id !== id) : x.items.map((i) => (i.id === id ? { ...i, ...r } : i)) }));
      toast(msg);
    } catch (e) { toast(e.message); }
  }
  return (
    <div className="stack">
      {mode === "listings" ? <Search placeholder="Title or listing no." onSearch={(v) => { setPage(1); setQ(v); }} /> : null}
      {!res ? <p className="muted">Loading…</p> : res.items.length === 0 ? <p className="muted">{mode === "pending" ? "Nothing waiting. All caught up." : "No listings found."}</p> : (
        <ul className="admin-list">
          {res.items.map((l) => {
            const img = l.photos && l.photos[0] ? photoURL(l, l.photos[0], "100x100") : null;
            const seller = l.expand && l.expand.seller;
            return (
              <li key={l.id} className="card admin-row">
                <span className="admin-ph">{img ? <img src={img} alt="" width="56" height="56" /> : null}</span>
                <div className="admin-info">
                  <Link href={`/listing/${l.id}`} target="_blank"><strong>{l.title}</strong></Link>
                  <div className="small muted">
                    {priceText(l)} · {CATEGORY_LABEL[l.category]}{SUBCAT_LABEL[l.subcategory] ? " › " + SUBCAT_LABEL[l.subcategory] : ""} · {TOWN_LABEL[l.town] || "Zambia"} · {ago(l.created)}
                    {seller ? <> · by <Link href={`/seller/${seller.id}`} target="_blank">{seller.name || "member"}</Link></> : null}
                  </div>
                  <div className="admin-flags small">
                    {l.pending ? <span className="tag">Waiting</span> : null}
                    {l.hidden ? <span className="tag">Hidden</span> : null}
                    {l.featured ? <span className="tag">Featured</span> : null}
                    {l.status === "sold" ? <span className="tag">Sold</span> : null}
                  </div>
                </div>
                <div className="admin-actions">
                  {l.pending ? <button className="btn btn-primary btn-sm" type="button" onClick={() => upd(l.id, { pending: false }, "Approved")}>Approve</button> : null}
                  <button className="btn btn-sm" type="button" onClick={() => upd(l.id, { hidden: !l.hidden }, l.hidden ? "Shown again" : "Hidden")}>{l.hidden ? "Unhide" : l.pending ? "Reject" : "Hide"}</button>
                  {!l.pending ? <button className="btn btn-ghost btn-sm" type="button" onClick={() => upd(l.id, { featured: !l.featured }, l.featured ? "No longer featured" : "Featured")}>{l.featured ? "Unfeature" : "Feature"}</button> : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {res && res.totalPages > 1 ? (
        <div className="admin-pager">
          <button className="btn btn-sm" type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="small muted">Page {page} of {res.totalPages}</span>
          <button className="btn btn-sm" type="button" disabled={page >= res.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      ) : null}
    </div>
  );
}

function Reports() {
  const [status, setStatus] = useState("new");
  const [res, setRes] = useState(null);
  useEffect(() => { setRes(null); call("reports", { status }).then(setRes).catch((e) => toast(e.message)); }, [status]);
  async function mark(r, s, hide) {
    try {
      if (hide && r.listing) await call("updateListing", { id: r.listing, data: { hidden: true } });
      await call("updateReport", { id: r.id, status: s });
      setRes((x) => ({ ...x, items: x.items.filter((i) => i.id !== r.id) }));
      toast(hide ? "Listing hidden, report closed" : "Report updated");
    } catch (e) { toast(e.message); }
  }
  return (
    <div className="stack">
      <div className="seg" role="group" aria-label="Report status">
        {[["new", "New"], ["reviewed", "Reviewed"], ["actioned", "Actioned"], ["dismissed", "Dismissed"]].map(([v, l]) => (
          <a key={v} href="#" aria-current={status === v ? "true" : undefined} onClick={(e) => { e.preventDefault(); setStatus(v); }}>{l}</a>
        ))}
      </div>
      {!res ? <p className="muted">Loading…</p> : res.items.length === 0 ? <p className="muted">No reports here.</p> : (
        <ul className="admin-list">
          {res.items.map((r) => {
            const l = r.expand && r.expand.listing;
            const who = r.expand && r.expand.reporter;
            return (
              <li key={r.id} className="card admin-row">
                <div className="admin-info">
                  <strong>{REASON[r.reason] || r.reason}</strong>
                  <div className="small">{l ? <Link href={`/listing/${l.id}`} target="_blank">{l.title}</Link> : <span className="muted">Listing removed</span>}{l && l.hidden ? <span className="tag">Hidden</span> : null}</div>
                  {r.details ? <p className="small">“{r.details}”</p> : null}
                  <div className="small muted">{ago(r.created)}{who ? <> · from <Link href={`/seller/${who.id}`} target="_blank">{who.name || "member"}</Link></> : null}</div>
                </div>
                {status === "new" || status === "reviewed" ? (
                  <div className="admin-actions">
                    {l && !l.hidden ? <button className="btn btn-primary btn-sm" type="button" onClick={() => mark(r, "actioned", true)}>Hide listing</button> : null}
                    {status === "new" ? <button className="btn btn-sm" type="button" onClick={() => mark(r, "reviewed")}>Mark reviewed</button> : null}
                    <button className="btn btn-ghost btn-sm" type="button" onClick={() => mark(r, "dismissed")}>Dismiss</button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Users({ me }) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [res, setRes] = useState(null);
  useEffect(() => { call("users", { q, page }).then(setRes).catch((e) => toast(e.message)); }, [q, page]);
  async function upd(u, data, msg) {
    if (data.banned && !window.confirm(`Ban ${u.name || u.email}? Their listings will be hidden.`)) return;
    try {
      const r = await call("updateUser", { id: u.id, data });
      setRes((x) => ({ ...x, items: x.items.map((i) => (i.id === u.id ? { ...i, ...r } : i)) }));
      toast(msg);
    } catch (e) { toast(e.message); }
  }
  return (
    <div className="stack">
      <Search placeholder="Name or email" onSearch={(v) => { setPage(1); setQ(v); }} />
      {!res ? <p className="muted">Loading…</p> : res.items.length === 0 ? <p className="muted">No members found.</p> : (
        <ul className="admin-list">
          {res.items.map((u) => (
            <li key={u.id} className="card admin-row">
              <div className="admin-info">
                <Link href={`/seller/${u.id}`} target="_blank"><strong>{u.name || "(no name)"}</strong></Link>
                <div className="small muted">{u.email} · {TOWN_LABEL[u.town] || "—"} · joined {ago(u.created)}</div>
                <div className="admin-flags small">
                  {u.is_admin ? <span className="tag">Admin</span> : null}
                  {u.trusted ? <span className="tag">Trusted</span> : null}
                  {u.is_shop ? <span className="tag" title={u.shop_address || ""}>Shop</span> : null}{u.is_shop && u.shop_address ? <span className="small muted"> · {u.shop_address}</span> : null}
                  {u.phone_verified ? <span className="tag">Phone ✓</span> : null}
                  {u.banned ? <span className="tag">Banned</span> : null}
                  {!u.verified ? <span className="tag">Email not confirmed</span> : null}
                </div>
              </div>
              <div className="admin-actions">
                <button className="btn btn-sm" type="button" onClick={() => upd(u, { trusted: !u.trusted }, u.trusted ? "Trusted badge removed" : "Marked trusted")}>{u.trusted ? "Untrust" : "Trust"}</button>
                <button className="btn btn-sm" type="button" title="Shops post stock: listings don't expire and go out of stock instead of sold" onClick={() => upd(u, { is_shop: !u.is_shop }, u.is_shop ? "No longer a shop" : "Marked as a shop")}>{u.is_shop ? "Not a shop" : "Make shop"}</button>
                {u.id !== me ? <button className="btn btn-ghost btn-sm" type="button" onClick={() => upd(u, { banned: !u.banned }, u.banned ? "Ban lifted" : "Banned")}>{u.banned ? "Unban" : "Ban"}</button> : null}
              </div>
            </li>
          ))}
        </ul>
      )}
      {res && res.totalPages > 1 ? (
        <div className="admin-pager">
          <button className="btn btn-sm" type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="small muted">Page {page} of {res.totalPages}</span>
          <button className="btn btn-sm" type="button" disabled={page >= res.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      ) : null}
    </div>
  );
}

function Settings() {
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { call("settings").then(setS).catch((e) => toast(e.message)); }, []);
  if (!s) return <p className="muted">Loading…</p>;
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try { setS(await call("updateSettings", { data: { require_approval: !!s.require_approval, require_verified: !!s.require_verified, announcement: s.announcement || "" } })); toast("Settings saved"); }
    catch (err) { toast(err.message); }
    setBusy(false);
  }
  return (
    <form className="card stack" onSubmit={save} style={{ maxWidth: 560 }}>
      <label className="check"><input type="checkbox" checked={!!s.require_approval} onChange={(e) => setS({ ...s, require_approval: e.target.checked })} /> New listings wait for approval before they go live</label>
      <label className="check"><input type="checkbox" checked={!!s.require_verified} onChange={(e) => setS({ ...s, require_verified: e.target.checked })} /> Members must verify their phone (WhatsApp) or email before messaging (posting always needs a confirmed email)</label>
      <div className="field">
        <label htmlFor="ad-ann">Announcement bar</label>
        <input id="ad-ann" maxLength={300} value={s.announcement || ""} onChange={(e) => setS({ ...s, announcement: e.target.value })} placeholder="Shown at the top of the home page. Leave empty to hide." />
      </div>
      <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Save settings"}</button>
    </form>
  );
}
