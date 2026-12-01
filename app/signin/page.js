import { Suspense } from "react";
import SignIn from "./SignIn";
export const metadata = { title: "Sign in or join", robots: { index: false } };
export default function Page() {
  return <div className="wrap"><Suspense fallback={null}><SignIn /></Suspense></div>;
}
