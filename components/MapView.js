"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

/**
 * OpenStreetMap map (Leaflet).
 * mode "markers": price pins that link to listings.
 * mode "area": an approximate circle around a point (seller's area, never an exact address).
 * mode "pick": tap to place a pin; calls onPick([lat, lng]).
 */
export default function MapView({ mode = "markers", points = [], center, zoom = 12, value, onPick, height = 320, label = "Map" }) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const L = useRef(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((mod) => {
      if (cancelled || !el.current || map.current) return;
      L.current = mod.default || mod;
      const m = L.current.map(el.current, { scrollWheelZoom: false, attributionControl: true }).setView(center || [-13.13, 27.85], zoom);
      L.current.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(m);
      map.current = m;
      layer.current = L.current.layerGroup().addTo(m);
      if (mode === "pick") m.on("click", (e) => pickRef.current && pickRef.current([+e.latlng.lat.toFixed(5), +e.latlng.lng.toFixed(5)]));
      draw();
      // The map is often laid out while hidden or still sizing; re-measure whenever its box changes.
      if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(() => { if (map.current) map.current.invalidateSize(); });
        ro.observe(el.current);
        m.once("unload", () => ro.disconnect());
      }
      setTimeout(() => { if (map.current) map.current.invalidateSize(); }, 250);
    });
    return () => {
      cancelled = true;
      if (map.current) { map.current.remove(); map.current = null; }
    };
  }, []); // eslint-disable-line

  useEffect(() => { draw(); }, [JSON.stringify(points), JSON.stringify(value), JSON.stringify(center)]); // eslint-disable-line

  function draw() {
    const Lf = L.current, m = map.current, g = layer.current;
    if (!Lf || !m || !g) return;
    g.clearLayers();
    const css = getComputedStyle(document.documentElement);
    const primary = css.getPropertyValue("--color-primary").trim() || "#0D6B3F";
    if (mode === "markers") {
      // Listings at the same spot (e.g. one shop) share one pin that opens a list.
      const groups = new Map();
      for (const p of points) {
        const k = `${(+p.lat).toFixed(4)},${(+p.lng).toFixed(4)}`;
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(p);
      }
      const bounds = [];
      for (const list of groups.values()) {
        const p = list[0];
        if (list.length === 1) {
          const icon = Lf.divIcon({ className: "map-pin", html: `<span>${escapeHtml(p.price)}</span>`, iconSize: null });
          const mk = Lf.marker([p.lat, p.lng], { icon, title: p.title, keyboard: true }).addTo(g);
          mk.on("click", () => { window.location.href = `/listing/${p.id}`; });
        } else {
          const icon = Lf.divIcon({ className: "map-pin map-pin--group", html: `<span>${list.length} items</span>`, iconSize: null });
          const html = `<ul class="map-list">${list.slice(0, 30).map((x) => `<li><a href="/listing/${encodeURIComponent(x.id)}"><b>${escapeHtml(x.price)}</b> ${escapeHtml(x.title || "")}</a></li>`).join("")}</ul>${list.length > 30 ? `<p class="map-more">+${list.length - 30} more in the list view</p>` : ""}`;
          Lf.marker([p.lat, p.lng], { icon, title: `${list.length} listings here`, keyboard: true }).addTo(g).bindPopup(html, { maxWidth: 280, maxHeight: 260 });
        }
        bounds.push([p.lat, p.lng]);
      }
      if (bounds.length > 1) m.fitBounds(bounds, { padding: [32, 32], maxZoom: 14 });
      else if (bounds.length === 1) m.setView(bounds[0], 13);
    } else if (mode === "area") {
      if (center) Lf.circle(center, { radius: 700, color: primary, weight: 2, fillOpacity: 0.15 }).addTo(g);
    } else if (mode === "pick") {
      if (value) {
        Lf.circleMarker(value, { radius: 10, color: "#FFFFFF", weight: 3, fillColor: primary, fillOpacity: 1 }).addTo(g);
        m.setView(value, Math.max(m.getZoom(), 13));
      } else if (center) {
        m.setView(center, zoom);
      }
    }
  }

  return <div ref={el} className="map" style={{ height }} role="region" aria-label={label} />;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
