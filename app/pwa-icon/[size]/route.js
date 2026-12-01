import { ImageResponse } from "next/og";

export async function GET(req, { params }) {
  const { size } = await params;
  const s = [180, 192, 512].includes(Number(size)) ? Number(size) : 192;
  const maskable = new URL(req.url).searchParams.get("maskable") === "1";
  const pad = maskable ? s * 0.18 : 0;
  const radius = maskable ? 0 : s * 0.22;
  const stripe = (s - pad * 2) * 0.09;
  return new ImageResponse(
    (
      <div style={{ width: s, height: s, display: "flex", background: maskable ? "#0D6B3F" : "transparent" }}>
        <div style={{ margin: pad, width: s - pad * 2, height: s - pad * 2, background: "#0D6B3F", borderRadius: radius, display: "flex", position: "relative", overflow: "hidden", alignItems: "center", justifyContent: "flex-start" }}>
          <div style={{ position: "absolute", right: stripe * 2, top: 0, bottom: 0, width: stripe, background: "#C8262F" }} />
          <div style={{ position: "absolute", right: stripe, top: 0, bottom: 0, width: stripe, background: "#1B1B1B" }} />
          <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: stripe, background: "#E57B1E" }} />
          <div style={{ color: "#FFFFFF", fontSize: (s - pad * 2) * 0.62, fontWeight: 800, marginLeft: (s - pad * 2) * 0.12, lineHeight: 1 }}>M</div>
        </div>
      </div>
    ),
    { width: s, height: s, headers: { "Cache-Control": "public, max-age=604800" } }
  );
}
