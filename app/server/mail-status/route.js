// GET /server/mail-status — says whether email is switched on (no secrets).
import { mailConfigured } from "@/lib/server/mailer";
export const dynamic = "force-dynamic";
export function GET() {
  return Response.json({ mail: mailConfigured(), from: mailConfigured() ? process.env.SMTP_USER : null });
}
