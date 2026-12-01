export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { runSavedSearchAlerts } = await import("./lib/server/alerts");
  // Check hourly; each saved search is emailed at most once a day.
  setTimeout(() => runSavedSearchAlerts(), 2 * 60 * 1000);
  setInterval(() => runSavedSearchAlerts(), 60 * 60 * 1000);
}
