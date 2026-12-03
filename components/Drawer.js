"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth, signOut, toast } from "@/lib/client";
import { useUnread } from "@/lib/chat";
import { CATEGORIES, SUBCATS } from "@/lib/labels";
import CategoryIcon from "./CategoryIcon";
import { Avatar } from "./Chrome";
import { PlusIcon } from "./Icons";

/** Phone menu: a panel that slides in from the left with categories (and their types) and account links. */
export default function Drawer() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready } = useAuth();
  const unread = useUnread();

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    // Any element with data-open-drawer (e.g. "All categories" on the home page) opens the menu.
    const onClick = (e) => { if (e.target.closest && e.target.closest("[data-open-drawer]")) { e.preventDefault(); setOpen(true); } };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("drawer-open", open);
  }, [open]);

  const close = () => setOpen(false);
  return (
    <>
      <button type="button" className="menu-btn" aria-label="Open menu" aria-expanded={open} aria-controls="drawer" onClick={() => setOpen(true)}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
      <div className="drawer-backdrop" onClick={close} aria-hidden="true" />
      <nav id="drawer" className="drawer" aria-label="Menu" aria-hidden={!open} inert={!open}>
        <div className="drawer-head">
          <Link href="/" className="logo" onClick={close}><img src="/logo-mark.svg" alt="" width="28" height="28" />Msika</Link>
          <button type="button" className="close" aria-label="Close menu" onClick={close}>×</button>
        </div>

        {ready && user ? (
          <div className="drawer-user">
            <Avatar user={user} />
            <div><strong>{user.name || "My account"}</strong><Link className="small" href={`/seller/${user.id}`} onClick={close}>My public page</Link></div>
          </div>
        ) : ready ? (
          <div className="drawer-join">
            <Link className="btn btn-primary btn-block" href="/signin?mode=signup" onClick={close}>Join free</Link>
            <Link className="btn btn-block" href="/signin?mode=signin" onClick={close}>Sign in</Link>
          </div>
        ) : null}

        <Link className="btn btn-primary btn-block drawer-sell" href="/sell" onClick={close}><PlusIcon /> Post a free listing</Link>

        <h2 className="side-h">Categories</h2>
        <ul className="drawer-cats">
          {CATEGORIES.map(([v, label], i) => (
            <li key={v}>
              <details>
                <summary>
                  <span className={"m-ico c-" + (i % 4)}><CategoryIcon cat={v} size={20} /></span>
                  <span className="m-name">{label}</span>
                  <span className="chev" aria-hidden="true">›</span>
                </summary>
                <ul>
                  <li><Link href={`/?category=${v}`} onClick={close}><strong>All in {label}</strong></Link></li>
                  {(SUBCATS[v] || []).map(([sv, sl]) => <li key={sv}><Link href={`/?category=${v}&sub=${sv}`} onClick={close}>{sl}</Link></li>)}
                </ul>
              </details>
            </li>
          ))}
        </ul>

        {ready && user ? (
          <>
            <h2 className="side-h">My account</h2>
            <ul className="drawer-links">
              <li><Link href="/account" onClick={close}>My listings</Link></li>
              <li><Link href="/messages" onClick={close}>Messages{unread ? <span className="count">{unread}</span> : null}</Link></li>
              <li><Link href="/saved" onClick={close}>Saved items & searches</Link></li>
              <li><Link href="/account/profile" onClick={close}>Edit profile</Link></li>
              {user.is_admin ? <li><Link href="/admin" onClick={close}>Admin</Link></li> : null}
              <li><button type="button" onClick={() => { signOut(); toast("Signed out"); close(); router.push("/"); }}>Sign out</button></li>
            </ul>
          </>
        ) : null}

        <h2 className="side-h">Msika</h2>
        <ul className="drawer-links">
          <li><Link href="/safety" onClick={close}>Safety tips</Link></li>
          <li><Link href="/blog" onClick={close}>Blog</Link></li>
          <li><Link href="/about" onClick={close}>About</Link></li>
          <li><Link href="/contact" onClick={close}>Contact</Link></li>
          <li><Link href="/terms" onClick={close}>Terms</Link></li>
          <li><Link href="/privacy" onClick={close}>Privacy policy</Link></li>
        </ul>
      </nav>
    </>
  );
}
