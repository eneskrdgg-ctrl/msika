// Saved-search alerts: once a day, email members whose saved searches have new listings.
import "server-only";
import { getAdmin } from "./admin";
import { sendMail, mailConfigured } from "./mailer";
import { listingsFilter, LIST_FIELDS } from "../pb";
import { pbDate, parseDate, priceText, SITE_URL } from "../labels";
import { paramsToQuery } from "../params";

const DAY = 24 * 3600 * 1000;
let running = false;

export async function runSavedSearchAlerts() {
  if (running || !mailConfigured()) return;
  running = true;
  try {
    const admin = await getAdmin();
    if (!admin) return;
    const cutoff = pbDate(Date.now() - DAY);
    // Two queries instead of one OR: the host's firewall rejects some OR filters.
    const [never, old] = await Promise.all([
      admin.collection("saved_searches").getFullList({ filter: 'alert = true && last_alert_at = ""', expand: "user", batch: 200 }),
      admin.collection("saved_searches").getFullList({ filter: admin.filter("alert = true && last_alert_at < {:c}", { c: cutoff }), expand: "user", batch: 200 }),
    ]);
    const due = [...never, ...old];
    for (const s of due) {
      const u = s.expand && s.expand.user;
      const since = s.last_alert_at || s.created;
      try {
        if (!u || u.email_off || u.banned || !u.email) continue;
        const f = listingsFilter(admin, s.params || {}) + " && " + admin.filter("refreshed_at > {:since}", { since });
        const r = await admin.collection("listings").getList(1, 5, { filter: f, sort: "-refreshed_at", fields: LIST_FIELDS });
        if (r.totalItems > 0) {
          const q = paramsToQuery(s.params || {});
          await sendMail({
            to: u.email,
            userId: u.id,
            subject: `${r.totalItems} new on Msika: ${s.name}`,
            heading: `${r.totalItems} new ${r.totalItems === 1 ? "listing matches" : "listings match"} “${s.name}”`,
            lines: r.items.map((l) => `${l.title} — ${priceText(l)}`),
            button: { label: "See the new listings", href: `${SITE_URL}/${q ? "?" + q : ""}` },
            footer: "You get this email because you turned on alerts for a saved search.",
          });
        }
      } catch (e) {
        console.error("saved search alert failed", s.id, e && e.message);
      }
      await admin.collection("saved_searches").update(s.id, { last_alert_at: pbDate() }).catch(() => {});
    }
  } catch (e) {
    console.error("alerts run failed", e && e.message);
  } finally {
    running = false;
  }
}
