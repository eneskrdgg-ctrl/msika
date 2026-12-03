// Resized photos. Hostinger's CDN drops "?thumb=" from image URLs, so PocketBase
// always served full-size files. The size lives in the path here instead, and the
// resize happens on our server with sharp.
import sharp from "sharp";

export const runtime = "nodejs";

const PB = (process.env.PB_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://getmsika.com").replace(/\/$/, "");
const SIZES = new Set(["100x100", "300x300", "400x300", "400x400", "800x0"]);
const SAFE = /^[A-Za-z0-9_.-]+$/;

export async function GET(_req, { params }) {
  const { col, id, size, file } = await params;
  const name = decodeURIComponent(file);
  if (!SIZES.has(size) || !SAFE.test(col) || !SAFE.test(id) || !SAFE.test(name)) {
    return new Response("Not found", { status: 404 });
  }
  const src = `${PB}/api/files/${col}/${id}/${encodeURIComponent(name)}`;
  let res;
  try {
    res = await fetch(src, { cache: "no-store" });
  } catch {
    return new Response("Upstream error", { status: 502 });
  }
  if (!res.ok) return new Response("Not found", { status: res.status === 404 ? 404 : 502 });

  const input = Buffer.from(await res.arrayBuffer());
  const [w, h] = size.split("x").map(Number);
  try {
    const out = await sharp(input, { failOn: "none" })
      .rotate()
      .resize(w || null, h || null, { fit: h ? "cover" : "inside", withoutEnlargement: true })
      .jpeg({ quality: 78, mozjpeg: true })
      .toBuffer();
    return new Response(out, {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    // Not an image sharp can read (e.g. gif/svg): hand back the original.
    return new Response(input, {
      headers: {
        "Content-Type": res.headers.get("content-type") || "application/octet-stream",
        "Cache-Control": "public, max-age=86400",
      },
    });
  }
}
