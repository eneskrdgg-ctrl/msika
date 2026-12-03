import { Suspense } from "react";
import ConfirmEmail from "./ConfirmEmail";
export const metadata = { title: "Confirm your email", robots: { index: false } };
export default function Page() { return <div className="wrap"><Suspense><ConfirmEmail /></Suspense></div>; }
