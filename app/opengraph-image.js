import { ImageResponse } from "next/og";
import { LOGO_DATA_URI } from "@/lib/logo-data";
export const alt = "Msika — Zambia's second-hand market";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#0D6B3F", color: "#FFFFFF", position: "relative" }}>
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, display: "flex" }}>
          <div style={{ width: 48, background: "#C8262F" }} /><div style={{ width: 48, background: "#1B1B1B" }} /><div style={{ width: 48, background: "#E57B1E" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <img src={LOGO_DATA_URI} width={150} height={150} alt="" style={{ borderRadius: 36, border: "6px solid #FFFFFF" }} />
          <div style={{ fontSize: 140, fontWeight: 800, letterSpacing: -6 }}>Msika</div>
        </div>
        <div style={{ fontSize: 48, marginTop: 16 }}>Zambia's second-hand market</div>
        <div style={{ fontSize: 32, marginTop: 24, opacity: 0.85 }}>Buy and sell near you. In Kwacha. On WhatsApp.</div>
      </div>
    ),
    size
  );
}
