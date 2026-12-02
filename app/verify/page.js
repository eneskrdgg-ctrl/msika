import VerifyGate from "@/components/VerifyGate";
export const metadata = { title: "Verify your account", robots: { index: false } };
export default function Page() { return <div className="wrap" style={{ paddingBlock: "var(--space-3)" }}><VerifyGate what="message sellers and post listings" /></div>; }
