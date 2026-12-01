// On server start: copy the SMTP settings from the Node.js environment into PocketBase,
// so PocketBase's own emails (password reset) use the same mailbox. The password stays
// in the environment and PocketBase settings only; it is never logged or shown.
import "server-only";
import { getAdmin } from "./admin";
import { mailConfigured } from "./mailer";
import { SITE_URL } from "../labels";

export async function syncMailSettings() {
  if (!mailConfigured()) return;
  try {
    const admin = await getAdmin();
    if (!admin) return;
    const port = Number(process.env.SMTP_PORT || 465);
    await admin.settings.update({
      meta: { appName: "Msika", appURL: SITE_URL, senderName: "Msika", senderAddress: process.env.SMTP_USER },
      smtp: { enabled: true, host: process.env.SMTP_HOST, port, username: process.env.SMTP_USER, password: process.env.SMTP_PASS, tls: port === 465, authMethod: "PLAIN" },
    });
    console.log("mail settings synced to PocketBase");
  } catch (e) {
    console.error("mail settings sync failed:", e && e.status, e && e.message);
  }
}
