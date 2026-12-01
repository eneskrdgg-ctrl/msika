"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useAuth, signOut, toast } from "@/lib/client";
import { avatarURL } from "@/lib/pb";
import { SearchIcon, PlusIcon, HomeIcon, UserIcon, HeartIcon } from "./Icons";

export function Avatar({ user, size }) {
  const src = avatarURL(user);
  const cls = "avatar" + (size === "lg" ? " lg" : "");
  if (src) return <img className={cls} src={src} alt="" />;
  return <span className={cls} aria-hidden="true">{(user?.name || user?.email || "?").trim()[0]?.toUpperCase()}</span>;
}

function SearchBoxInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const pathname = usePathname();
  const [q, setQ] = useState(sp.get("q") || "");
  useEffect(() => { if (pathname === "/") setQ(sp.get("q") || ""); }, [sp, pathname]);
  function submit(e) {
    e.preventDefault();
    const next = new URLSearchParams(pathname === "/" ? sp.toString() : "");
    if (q.trim()) next.set("q", q.trim()); else next.delete("q");
    next.delete("page");
    router.push("/" + (next.toString() ? "?" + next.toString() : ""));
  }
  return (
    <form className="header-search" role="search" onSubmit={submit}>
      <label className="searchbox" htmlFor="site-search">
        <span className="sr-only">Search listings</span>
        <input id="site-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search phones, sofas, cars…" autoComplete="off" enterKeyHint="search" />
        <button type="submit" aria-label="Search"><SearchIcon /></button>
      </label>
    </form>
  );
}
export function SearchBox() {
  return <Suspense fallback={<div className="header-search"><div className="searchbox" /></div>}><SearchBoxInner /></Suspense>;
}

export function AccountNav() {
  const { user, ready } = useAuth();
  const pathname = usePathname();
  const ref = useRef(null);
  const router = useRouter();
  useEffect(() => { if (ref.current) ref.current.open = false; }, [pathname]);
  return (
    <nav className="header-nav" aria-label="Main">
      <Link className="navlink hide-sm" href="/saved" aria-current={pathname === "/saved" ? "page" : undefined}>Saved</Link>
      <Link className="btn btn-primary hide-sm-only" href="/sell"><PlusIcon /> Sell</Link>
      {!ready ? null : user ? (
        <details className="account-menu" ref={ref}>
          <summary aria-label="Your account"><Avatar user={user} /><span className="hide-sm-only" style={{ fontWeight: 600, maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name || "Account"}</span></summary>
          <div className="menu">
            <Link href="/account">My listings</Link>
            <Link href="/account/profile">Edit profile</Link>
            <Link href="/saved">Saved</Link>
            <Link href={`/seller/${user.id}`}>My public page</Link>
            <button type="button" onClick={() => { signOut(); toast("Signed out"); router.push("/"); }}>Sign out</button>
          </div>
        </details>
      ) : (
        <Link className="navlink" href={"/signin" + (pathname && pathname !== "/signin" ? "?next=" + encodeURIComponent(pathname) : "")}>Sign in</Link>
      )}
    </nav>
  );
}

export function TabBar() {
  const pathname = usePathname() || "/";
  const { user } = useAuth();
  const cur = (p) => (p === "/" ? pathname === "/" : pathname.startsWith(p)) ? "page" : undefined;
  return (
    <nav className="tabbar" aria-label="Quick links">
      <Link href="/" aria-current={cur("/")}><HomeIcon />Home</Link>
      <Link href="/?focus=search" onClick={(e) => { const el = document.getElementById("site-search"); if (el && pathname === "/") { e.preventDefault(); el.focus(); } }}><SearchIcon />Search</Link>
      <Link href="/sell" className="sell" aria-current={cur("/sell")}><span className="plus"><PlusIcon /></span>Sell</Link>
      <Link href="/saved" aria-current={cur("/saved")}><HeartIcon />Saved</Link>
      <Link href={user ? "/account" : "/signin"} aria-current={cur("/account") || cur("/signin")}><UserIcon />Me</Link>
    </nav>
  );
}

export function Toaster() {
  const [msg, setMsg] = useState("");
  useEffect(() => {
    let t;
    const on = (e) => { setMsg(e.detail); clearTimeout(t); t = setTimeout(() => setMsg(""), 2800); };
    window.addEventListener("msika:toast", on);
    return () => { window.removeEventListener("msika:toast", on); clearTimeout(t); };
  }, []);
  return <div className="toast" role="status" aria-live="polite" hidden={!msg}>{msg}</div>;
}

export function FocusSearch() {
  const sp = useSearchParams();
  useEffect(() => {
    if (sp.get("focus") === "search") document.getElementById("site-search")?.focus();
  }, [sp]);
  return null;
}
