// On server start: copy the SMTP settings from the Node.js environment into PocketBase,
// so PocketBase's own emails (password reset) use the same mailbox. The password stays
// in the environment and PocketBase settings only; it is never logged or shown.
import "server-only";
import { getAdmin } from "./admin";
import { mailConfigured } from "./mailer";
import { SITE_URL } from "../labels";
import { withSignature } from "./signature";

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
    // PocketBase's own emails (confirm email, reset password, ...) get the same signature.
    const users = await admin.collections.getOne("users");
    const patch = {};
    for (const k of ["verificationTemplate", "resetPasswordTemplate", "confirmEmailChangeTemplate"]) {
      if (users[k] && users[k].body) { const body = withSignature(users[k].body); if (body !== users[k].body) patch[k] = { ...users[k], body }; }
    }
    for (const k of ["otp", "authAlert"]) {
      const t = users[k] && users[k].emailTemplate;
      if (t && t.body) { const body = withSignature(t.body); if (body !== t.body) patch[k] = { ...users[k], emailTemplate: { ...t, body } }; }
    }
    if (Object.keys(patch).length) { await admin.collections.update("users", patch); console.log("email signature added to PocketBase templates"); }
  } catch (e) {
    console.error("mail settings sync failed:", e && e.status, e && e.message);
  }
}
