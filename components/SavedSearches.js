"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getPB, listingsFilter } from "@/lib/pb";
import { paramsToQuery } from "@/lib/params";
import { pbDate, ago } from "@/lib/labels";
import { toast } from "@/lib/client";

export default function SavedSearches({ userId }) {
  const router = useRouter();
  const [rows, setRows] = useState(null);
  const [counts, setCounts] = useState({});
  useEffect(() => {
    const pb = getPB();
    pb.collection("saved_searches").getFullList({ filter: pb.filter("user = {:u}", { u: userId }), sort: "-created" }).then(async (r) => {
      setRows(r);
      const c = {};
      for (const s of r) {
        try {
          const f = listingsFilter(pb, s.params || {}) + " && " + pb.filter("refreshed_at > {:seen}", { seen: s.last_seen_at || s.created });
          c[s.id] = (await pb.collection("listings").getList(1, 1, { filter: f, fields: "id" })).totalItems;
        } catch { c[s.id] = 0; }
      }
      setCounts(c);
    }).catch(() => setRows([]));
  }, [userId]);
  if (!rows) return null;
  if (!rows.length) return <p className="small muted">No saved searches. Use “Save search” above the results to get one here.</p>;
  return (
    <ul className="mine" style={{ listStyle: "none", padding: 0, margin: 0 }}>
      {rows.map((s) => (
        <li key={s.id} className="mine-row" style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
          <div className="info">
            <button type="button" className="linkish" onClick={async () => {
              getPB().collection("saved_searches").update(s.id, { last_seen_at: pbDate() }).catch(() => {});
              const q = paramsToQuery(s.params || {});
              router.push("/" + (q ? "?" + q : ""));
            }}>{s.name}</button>
            <span className="small muted">{counts[s.id] ? <strong className="new-count">{counts[s.id]} new</strong> : "No new items"} · saved {ago(s.created)}</span>
            <label className="check small" style={{ minHeight: 32 }}>
              <input type="checkbox" checked={!!s.alert} onChange={async (e) => {
                const alert = e.target.checked;
                setRows(rows.map((x) => (x.id === s.id ? { ...x, alert } : x)));
                try { await getPB().collection("saved_searches").update(s.id, { alert, last_alert_at: pbDate() }); toast(alert ? "We'll email you once a day when new items match" : "Email alerts off for this search"); }
                catch { toast("Couldn't change the alert."); }
              }} /> Email me new matches (daily)
            </label>
          </div>
          <div className="acts" style={{ gridColumn: "auto" }}>
            <button type="button" className="btn btn-sm btn-ghost" onClick={async () => {
              try { await getPB().collection("saved_searches").delete(s.id); setRows(rows.filter((x) => x.id !== s.id)); toast("Search removed"); } catch { toast("Couldn't remove it."); }
            }}>Remove</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
