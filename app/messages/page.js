import Inbox from "./Inbox";
export const metadata = { title: "Messages", robots: { index: false } };
export default function Page() { return <div className="wrap"><Inbox /></div>; }
