import Link from "next/link";

export default function MemberGate({ next, what = "the description, the seller's phone number and chat" }) {
  const q = next ? "&next=" + encodeURIComponent(next) : "";
  return (
    <div className="gate">
      <div className="gate-lines" aria-hidden="true"><span /><span /><span style={{ width: "60%" }} /></div>
      <div className="gate-card">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 1 1 6 0v3H9Z" /></svg>
        <strong>Members only</strong>
        <p className="small muted">Join Msika for free to see {what}. It takes one minute.</p>
        <div className="row" style={{ justifyContent: "center" }}>
          <Link className="btn btn-primary" href={"/signin?mode=signup" + q}>Join free</Link>
          <Link className="btn" href={"/signin?mode=signin" + q}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}
