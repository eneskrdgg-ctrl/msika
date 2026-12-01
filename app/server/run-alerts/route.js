// GET /server/run-alerts — called hourly by a Hostinger cron job (the app sleeps when idle,
// so an in-process timer can't be relied on). Safe to call by anyone: each saved search is
// emailed at most once a day, and runs are spaced at least 10 minutes apart.
import { runSavedSearchAlerts } from "@/lib/server/alerts";
export const dynamic = "force-dynamic";
let last = 0;
export async function GET() {
  if (Date.now() - last < 10 * 60 * 1000) return Response.json({ ran: false, reason: "too_soon" });
  last = Date.now();
  await runSavedSearchAlerts();
  return Response.json({ ran: true });
}
