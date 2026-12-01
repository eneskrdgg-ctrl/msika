export default function manifest() {
  return {
    name: "Msika — Zambia's second-hand market",
    short_name: "Msika",
    description: "Buy and sell near you. In Kwacha. On WhatsApp.",
    start_url: "/?source=app",
    scope: "/",
    display: "standalone",
    background_color: "#F4F6F2",
    theme_color: "#0D6B3F",
    lang: "en",
    categories: ["shopping", "lifestyle"],
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512?maskable=1", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/logo-mark.svg", sizes: "any", type: "image/svg+xml" },
    ],
    shortcuts: [
      { name: "Sell something", url: "/sell" },
      { name: "Messages", url: "/messages" },
      { name: "Saved", url: "/saved" },
    ],
  };
}
