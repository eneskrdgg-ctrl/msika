export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  // The host's bot filter now blocks requests with Node's default User-Agent, which broke every
  // server-side call to our own PocketBase ("The market is waking up"). Name our server instead.
  const own = new URL(process.env.PB_URL || "https://getmsika.com").host;
  const plain = globalThis.fetch;
  globalThis.fetch = (input, init = {}) => {
    try {
      const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
      if (url.host === own || url.host === "www." + own) {
        const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
        if (!headers.has("user-agent")) headers.set("user-agent", "curl/8.5.0 (compatible; MsikaServer/1.0; +https://getmsika.com)");
        init = { ...init, headers };
      }
    } catch {}
    return plain(input, init);
  };
  const { runSavedSearchAlerts } = await import("./lib/server/alerts");
  const { syncMailSettings } = await import("./lib/server/mailsync");
  const { runIndexNow } = await import("./lib/server/indexnow");
  // Tell search engines about new pages: once a few minutes after start, then hourly.
  setTimeout(() => runIndexNow(), 5 * 60 * 1000);
  setInterval(() => runIndexNow(), 60 * 60 * 1000);
  setTimeout(() => syncMailSettings(), 15 * 1000);
  // Check hourly; each saved search is emailed at most once a day.
  setTimeout(() => runSavedSearchAlerts(), 2 * 60 * 1000);
  setInterval(() => runSavedSearchAlerts(), 60 * 60 * 1000);
}
