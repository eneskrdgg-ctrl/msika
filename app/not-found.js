import Link from "next/link";
export const metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <div className="wrap">
      <div className="empty" style={{ marginTop: "var(--space-4)" }}>
        <h1 style={{ fontSize: "var(--text-h2)" }}>This page wandered off.</h1>
        <p>Let's get you back to the market.</p>
        <Link className="btn btn-primary" href="/">Go to Msika</Link>
      </div>
    </div>
  );
}
