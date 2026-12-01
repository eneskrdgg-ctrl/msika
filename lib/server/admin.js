// Server-only: a PocketBase client signed in as superuser, for trusted work (emails).
// Never import this from a client component, and never use it to render pages for visitors.
import "server-only";
import PocketBase from "pocketbase";

let admin = null;
let authed = 0;

export function adminConfigured() {
  return !!(process.env.PB_SUPERUSER_EMAIL && process.env.PB_SUPERUSER_PASSWORD);
}

export async function getAdmin() {
  if (!adminConfigured()) return null;
  if (!admin) {
    admin = new PocketBase((process.env.PB_URL || "https://getmsika.com").replace(/\/$/, ""));
    admin.autoCancellation(false);
  }
  if (!admin.authStore.isValid || Date.now() - authed > 6 * 3600 * 1000) {
    await admin.collection("_superusers").authWithPassword(process.env.PB_SUPERUSER_EMAIL, process.env.PB_SUPERUSER_PASSWORD);
    authed = Date.now();
  }
  return admin;
}
