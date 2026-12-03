// POST /server/notify  { conversation }  — called by the sender after a chat message.
// Emails the other person if they haven't read it, at most once every 30 minutes per chat.
import PocketBase from "pocketbase";
import { getAdmin } from "@/lib/server/admin";
import { sendMail, mailConfigured } from "@/lib/server/mailer";
import { pbDate, parseDate, SITE_URL } from "@/lib/labels";

export const dynamic = "force-dynamic";
const QUIET_MS = 30 * 60 * 1000;

export async function POST(req) {
  if (!mailConfigured()) return Response.json({ sent: false, reason: "mail_off" });
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  let body = {};
  try { body = await req.json(); } catch {}
  const convId = String(body.conversation || "");
  if (!token || !/^[a-z0-9]{15}$/.test(convId)) return Response.json({ error: "bad_request" }, { status: 400 });

  // Act as the sender: the collection rules prove they take part in this chat.
  const me = new PocketBase((process.env.PB_URL || SITE_URL).replace(/\/$/, ""));
  me.authStore.save(token, null);
  let conv, sender;
  try {
    sender = (await me.collection("users").authRefresh()).record;
    conv = await me.collection("conversations").getOne(convId, { expand: "listing" });
  } catch {
    return Response.json({ error: "not_allowed" }, { status: 403 });
  }
  if (conv.last_sender !== sender.id) return Response.json({ sent: false, reason: "not_last_sender" });
  const toBuyer = conv.seller === sender.id;
  const recipientId = toBuyer ? conv.buyer : conv.seller;
  const readAt = parseDate(toBuyer ? conv.buyer_read_at : conv.seller_read_at);
  const notifiedAt = parseDate(toBuyer ? conv.buyer_notified_at : conv.seller_notified_at);
  if (readAt >= parseDate(conv.last_at)) return Response.json({ sent: false, reason: "already_read" });
  if (notifiedAt && Date.now() - notifiedAt < QUIET_MS) return Response.json({ sent: false, reason: "quiet" });

  const admin = await getAdmin().catch(() => null);
  if (!admin) return Response.json({ sent: false, reason: "admin_off" });
  const rec = await admin.collection("users").getOne(recipientId, { fields: "email,name,email_off,banned" }).catch(() => null);
  if (!rec || rec.email_off || rec.banned || !rec.email) return Response.json({ sent: false, reason: "recipient_off" });

  const title = conv.expand && conv.expand.listing ? conv.expand.listing.title : "your listing";
  try {
    await sendMail({
      to: rec.email,
      userId: recipientId,
      subject: `New message from ${sender.name || "a Msika member"} about “${title}”`,
      heading: `${sender.name || "Someone"} sent you a message`,
      lines: [`About: ${title}`, `“${String(conv.last_text || "").slice(0, 160)}”`],
      button: { label: "Reply on Msika", href: `${SITE_URL}/messages/${conv.id}` },
    });
    await admin.collection("conversations").update(conv.id, { [toBuyer ? "buyer_notified_at" : "seller_notified_at"]: pbDate() });
    return Response.json({ sent: true });
  } catch (e) {
    console.error("notify mail failed", e && e.message);
    return Response.json({ sent: false, reason: "smtp_error" }, { status: 502 });
  }
}
