import { ImageResponse } from "next/og";
import { LOGO_DATA_URI } from "@/lib/logo-data";

export async function GET(req, { params }) {
  const { size } = await params;
  const s = [180, 192, 512].includes(Number(size)) ? Number(size) : 192;
  const maskable = new URL(req.url).searchParams.get("maskable") === "1";
  // Maskable icons keep the mark inside the safe zone on a full green background.
  const inner = maskable ? Math.round(s * 0.72) : s;
  return new ImageResponse(
    (
      <div style={{ width: s, height: s, display: "flex", alignItems: "center", justifyContent: "center", background: maskable ? "#0D6B3F" : "transparent" }}>
        <img src={LOGO_DATA_URI} width={inner} height={inner} alt="" />
      </div>
    ),
    { width: s, height: s, headers: { "Cache-Control": "public, max-age=604800" } }
  );
}
