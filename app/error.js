"use client";
import Link from "next/link";
export default function Error({ reset }) {
  return (
    <div className="wrap">
      <div className="empty" role="alert" style={{ marginTop: "var(--space-4)" }}>
        <h1 style={{ fontSize: "var(--text-h2)" }}>Something went wrong loading this page.</h1>
        <p>The market may be waking up or your connection dropped. Try again in a few seconds.</p>
        <div className="row" style={{ justifyContent: "center" }}>
          <button type="button" className="btn btn-primary" onClick={() => reset()}>Try again</button>
          <Link className="btn" href="/">Go to Msika</Link>
        </div>
      </div>
    </div>
  );
}
