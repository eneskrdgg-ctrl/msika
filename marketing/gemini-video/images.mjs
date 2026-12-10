// Step 2: draw each scene in scenes.json with Gemini's image model -> img/01.png ... img/20.png
// Already-drawn images are skipped, so the script can be re-run after an error.
// Usage: node images.mjs            (all)   |   node images.mjs 7   (redraw scene 7 only)
import fs from "fs";
import { chat } from "./gemini.mjs";

const MODEL = process.env.IMAGE_MODEL || "gemini-3.1-flash-image";
const STYLE = " Consistent warm documentary photography look. Absolutely no text, letters, numbers, signs, logos or watermarks anywhere in the image. Any phone screen is dark or turned away from the camera.";
const dir = new URL("./img/", import.meta.url);
fs.mkdirSync(dir, { recursive: true });
const scenes = JSON.parse(fs.readFileSync(new URL("./scenes.json", import.meta.url), "utf8"));
const only = process.argv[2] ? Number(process.argv[2]) : null;

function findImage(msg) {
  // The OpenAI-compatible endpoint can return the picture in a few shapes; look for a data URL anywhere.
  const m = JSON.stringify(msg).match(/data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)/);
  return m ? { ext: m[1] === "jpeg" ? "jpg" : m[1], data: Buffer.from(m[2], "base64") } : null;
}

for (const [i, s] of scenes.entries()) {
  const n = String(i + 1).padStart(2, "0");
  if (only && i + 1 !== only) continue;
  if (!only && fs.readdirSync(dir).some((f) => f.startsWith(n + "."))) { console.log(n, "already drawn"); continue; }
  const msg = await chat(MODEL, [{ role: "user", content: s.prompt + STYLE }], {
    modalities: ["image", "text"],
    extra_body: { google: { image_config: { aspect_ratio: "9:16" } } },
  });
  const img = findImage(msg);
  if (!img) throw new Error(`Scene ${n}: no image in reply: ${JSON.stringify(msg).slice(0, 300)}`);
  for (const f of fs.readdirSync(dir)) if (f.startsWith(n + ".")) fs.unlinkSync(new URL(f, dir));
  fs.writeFileSync(new URL(`${n}.${img.ext}`, dir), img.data);
  console.log(n, "drawn", Math.round(img.data.length / 1024) + " KB");
}
