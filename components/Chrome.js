"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useAuth, signOut, toast } from "@/lib/client";
import { avatarURL } from "@/lib/pb";
import { SearchIcon, PlusIcon, HomeIcon, UserIcon, HeartIcon, ChatIcon } from "./Icons";
import { useUnread } from "@/lib/chat";

export function Avatar({ user, size }) {
  const src = avatarURL(user);
  const [broken, setBroken] = useState(false);
  const cls = "avatar" + (size === "lg" ? " lg" : "");
  // A photo that fails to load falls back to the first letter of the name.
  if (src && !broken) return <img className={cls} src={src} alt={(user?.name || "Member") + " — profile photo"} onError={() => setBroken(true)} />;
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
  const unread = useUnread();
  const pathname = usePathname();
  const ref = useRef(null);
  const router = useRouter();
  useEffect(() => { if (ref.current) ref.current.open = false; }, [pathname]);
  return (
    <nav className="header-nav" aria-label="Main">
      {user ? <Link className="navlink hide-sm" href="/messages" aria-current={pathname.startsWith("/messages") ? "page" : undefined}>Messages{unread ? <span className="count" aria-label={`${unread} unread`}>{unread}</span> : null}</Link> : null}
      <Link className="navlink hide-sm" href="/saved" aria-current={pathname === "/saved" ? "page" : undefined}>Saved</Link>
      <Link className="btn btn-primary hide-sm-only" href="/sell"><PlusIcon /> Sell</Link>
      {!ready ? null : user ? (
        <details className="account-menu" ref={ref}>
          <summary aria-label="Your account"><Avatar user={user} /><span className="hide-sm-only" style={{ fontWeight: 600, maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name || "Account"}</span></summary>
          <div className="menu">
            <Link href="/account">My listings</Link>
            <Link href="/messages">Messages{unread ? ` (${unread})` : ""}</Link>
            <Link href="/account/profile">Edit profile</Link>
            <Link href="/saved">Saved</Link>
            <Link href={`/seller/${user.id}`}>My public page</Link>
            {user.is_admin ? <Link href="/admin">Admin</Link> : null}
            <button type="button" onClick={() => { signOut(); toast("Signed out"); router.push("/"); }}>Sign out</button>
          </div>
        </details>
      ) : (
        <>
          <Link className="navlink" href={"/signin?mode=signin" + (pathname && pathname !== "/signin" ? "&next=" + encodeURIComponent(pathname) : "")}>Sign in</Link>
          <Link className="btn btn-primary btn-sm join" href={"/signin?mode=signup" + (pathname && pathname !== "/signin" ? "&next=" + encodeURIComponent(pathname) : "")}>Join free</Link>
        </>
      )}
    </nav>
  );
}

export function TabBar() {
  const pathname = usePathname() || "/";
  const { user } = useAuth();
  const unread = useUnread();
  const cur = (p) => (p === "/" ? pathname === "/" : pathname.startsWith(p)) ? "page" : undefined;
  useEffect(() => {
    // Give the screen back while reading: hide the bar on scroll down, show it on scroll up.
    if (pathname.startsWith("/messages")) return;
    let last = window.scrollY;
    const root = document.documentElement;
    const on = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      root.classList.toggle("tabbar-away", y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); root.classList.remove("tabbar-away"); };
  }, [pathname]);
  return (
    <nav className="tabbar" aria-label="Quick links">
      <Link href="/" aria-current={cur("/")}><HomeIcon />Home</Link>
      <Link href={user ? "/messages" : "/signin?next=/messages"} aria-current={cur("/messages")}><span className="ico"><ChatIcon />{unread ? <span className="count">{unread}</span> : null}</span>Chats</Link>
      <Link href="/sell" className="sell" aria-current={cur("/sell")}><span className="plus"><PlusIcon /></span>Sell</Link>
      <Link href="/saved" aria-current={cur("/saved")}><HeartIcon />Saved</Link>
      <Link href={user ? "/account" : "/signin?mode=signup"} aria-current={cur("/account") || cur("/signin")}><UserIcon />{user ? "Me" : "Join"}</Link>
    </nav>
  );
}

export function Toaster() {
  const [msg, setMsg] = useState("");
  const [n, setN] = useState(0);
  useEffect(() => {
    let t;
    const on = (e) => { setMsg(e.detail); setN((x) => x + 1); clearTimeout(t); t = setTimeout(() => setMsg(""), 2800); };
    window.addEventListener("msika:toast", on);
    return () => { window.removeEventListener("msika:toast", on); clearTimeout(t); };
  }, []);
  return <div key={n} className="toast" role="status" aria-live="polite" hidden={!msg}>{msg}</div>;
}

/* Fade listing photos in once they have loaded (light: one listener for the whole page). */
export function ImageFade() {
  useEffect(() => {
    const root = document.documentElement;
    const mark = (img) => img.classList.add("in");
    const on = (e) => { const t = e.target; if (t && t.tagName === "IMG") mark(t); };
    document.addEventListener("load", on, true);
    document.addEventListener("error", on, true);
    root.classList.add("img-fade");
    const sweep = () => document.querySelectorAll(".ph img:not(.in), .lrow img:not(.in)").forEach((img) => { if (img.complete) mark(img); });
    sweep();
    const mo = new MutationObserver(sweep);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { document.removeEventListener("load", on, true); document.removeEventListener("error", on, true); mo.disconnect(); root.classList.remove("img-fade"); };
  }, []);
  return null;
}

export function FocusSearch() {
  const sp = useSearchParams();
  useEffect(() => {
    if (sp.get("focus") === "search") document.getElementById("site-search")?.focus();
  }, [sp]);
  return null;
}

export function PWA() {
  const [prompt, setPrompt] = useState(null);
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
    let dismissed = false;
    try { dismissed = localStorage.getItem("msika:install-dismissed") === "1"; } catch {}
    const on = (e) => { e.preventDefault(); window.__msikaInstall = e; window.dispatchEvent(new Event("msika:installable")); setPrompt(e); if (!dismissed) setHidden(false); };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);
  if (!prompt || hidden) return null;
  return (
    <div className="install" role="dialog" aria-label="Install Msika">
      <img src="/logo-mark.svg" alt="" width="32" height="32" />
      <span><strong>Get the Msika app</strong><br /><span className="small muted">Free, fast and uses little data.</span></span>
      <button type="button" className="btn btn-primary btn-sm" onClick={async () => { prompt.prompt(); try { await prompt.userChoice; } catch {} setPrompt(null); }}>Install</button>
      <button type="button" className="close" aria-label="Not now" onClick={() => { setHidden(true); try { localStorage.setItem("msika:install-dismissed", "1"); } catch {} }}>×</button>
    </div>
  );
}
