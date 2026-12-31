import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import Link from "next/link";
import { Suspense } from "react";
import Drawer from "@/components/Drawer";
import IdleLogout from "@/components/IdleLogout";
import RefCapture from "@/components/RefCapture";
import NewYear from "@/components/NewYear";
import { AccountNav, SearchBox, TabBar, Toaster, FocusSearch, PWA, ImageFade } from "@/components/Chrome";
import { SITE_URL, CATEGORIES, TOWNS } from "@/lib/labels";
import { landingPath } from "@/lib/seo";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Msika — Buy & sell in Zambia: second-hand & local shops", template: "%s | Msika" },
  description: "Free classifieds for Zambia. Find phones, furniture, cars, clothes and more in your town, priced in Kwacha. Chat with sellers safely on Msika.",
  icons: { icon: [{ url: "/logo-mark.svg", type: "image/svg+xml" }], apple: [{ url: "/pwa-icon/180" }] },
  appleWebApp: { capable: true, title: "Msika", statusBarStyle: "default" },
  openGraph: { siteName: "Msika", type: "website", locale: "en_ZM" },
  twitter: { card: "summary_large_image" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#161E1A" },
  ],
};

const footCats = ["phones", "vehicles", "furniture", "electronics"];
const footTowns = ["lusaka", "kitwe", "ndola", "livingstone"];
const POPULAR = [["lusaka", "phones"], ["lusaka", "vehicles"], ["lusaka", "furniture"], ["lusaka", "property"], ["lusaka", "computers"], ["lusaka", "electronics"],
  ["kitwe", "phones"], ["kitwe", "vehicles"], ["ndola", "phones"], ["ndola", "furniture"], ["", "vehicles"], ["", "phones"], ["", "farming"], ["", "livestock"],
  ["livingstone", ""], ["kabwe", ""], ["chingola", ""], ["solwezi", ""], ["chipata", ""], ["", ""]];
const catLabel = Object.fromEntries(CATEGORIES);
const townLabel = Object.fromEntries(TOWNS);

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only">Skip to content</a>
        <header className="site-header">
          <div className="wrap bar">
            <Drawer />
            <Link className="logo" href="/" aria-label="Msika home">
              <img src="/logo-mark.svg" alt="" width="32" height="32" />
              Msika
            </Link>
            <SearchBox />
            <AccountNav />
          </div>
          <div className="flag-band" aria-hidden="true"><span /><span /><span /><span /></div>
        </header>
        <NewYear />
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="wrap cols">
            <div>
              <h3>Msika</h3>
              <ul>
                <li><Link href="/about">About</Link></li>
                <li><Link href="/safety">Safety tips</Link></li>
                <li><Link href="/blog">Blog</Link></li>
                <li><Link href="/contact">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h3>Popular</h3>
              <ul>{footCats.map((c) => <li key={c}><Link href={landingPath("", c)}>{catLabel[c]}</Link></li>)}</ul>
            </div>
            <div>
              <h3>Towns</h3>
              <ul>{footTowns.map((t) => <li key={t}><Link href={landingPath(t, "")}>{townLabel[t]}</Link></li>)}</ul>
            </div>
            <div>
              <h3>Legal</h3>
              <ul>
                <li><Link href="/terms">Terms</Link></li>
                <li><Link href="/privacy">Privacy</Link></li>
              </ul>
            </div>
            <div>
              <h3>Get in touch</h3>
              <ul>
                <li><a href="mailto:info@getmsika.com">info@getmsika.com</a></li>
                <li><a href="https://www.facebook.com/1462920000241341" rel="noopener" target="_blank">Facebook</a></li>
                <li><a href="https://www.instagram.com/getmsika" rel="noopener" target="_blank">Instagram</a></li>
                <li>Support open 24/7</li>
                <li>Lusaka, Zambia</li>
              </ul>
            </div>
          </div>
          <nav className="wrap foot-essentials" aria-label="About Msika">
            <Link href="/about">About</Link>
            <Link href="/safety">Safety tips</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/blog">Blog</Link>
            <a href="mailto:info@getmsika.com">info@getmsika.com</a>
            <span>Support 24/7</span>
          </nav>
          <div className="wrap foot-popular">
            <h3>Popular searches</h3>
            <ul>{POPULAR.map(([t, c]) => <li key={t + c}><Link href={landingPath(t, c)}>{(c ? catLabel[c] : "Buy & sell") + " in " + (t ? townLabel[t] : "Zambia")}</Link></li>)}</ul>
          </div>
          <div className="wrap">
            <div className="bottom">
              <span>© {new Date().getFullYear()} Msika · Made in Zambia</span>
              <span>Prices in Zambian Kwacha. Meet in public and check before you pay.</span>
            </div>
          </div>
        </footer>
        <TabBar />
        <Toaster />
        <ImageFade />
        <PWA />
        <IdleLogout />
        <RefCapture />
        <Suspense fallback={null}><FocusSearch /></Suspense>
      </body>
    </html>
  );
}
