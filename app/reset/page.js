import { Suspense } from "react";
import Reset from "./Reset";
export const metadata = { title: "Choose a new password", robots: { index: false } };
export default function Page() { return <div className="wrap"><Suspense><Reset /></Suspense></div>; }
