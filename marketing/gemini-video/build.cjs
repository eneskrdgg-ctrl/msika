// Step 3: img/*.png + scenes.json -> msika-gemini.mp4 (1080x1920, ~45 s, synthesized music)
// Each photo slowly zooms; caption, flag stripe and Msika bar are drawn on top; logo end card last.
const { createRequire } = require("module");
const fs = require("fs"); const path = require("path"); const { execSync } = require("child_process");
const ROOT = path.resolve(__dirname, "../..");
const pw = createRequire(path.join(ROOT, "x.js"))("playwright");
const FONTS = process.env.FONTS_DIR || path.join(ROOT, "node_modules/@fontsource-variable");
const b64 = (f) => fs.readFileSync(f).toString("base64");
const logo = "data:image/svg+xml;base64," + b64(path.join(ROOT, "public/logo-mark.svg"));
const scenes = JSON.parse(fs.readFileSync(path.join(__dirname, "scenes.json"), "utf8"));
const IMG = path.join(__dirname, "img"), OUT = path.join(__dirname, "out");
const SEC = Number(process.env.SCENE_SECONDS || 2.1), END = 3.5, BPM = 114;

const css = `
@font-face{font-family:Bric;src:url(data:font/woff2;base64,${b64(FONTS + "/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2")}) format("woff2");font-weight:200 800}
@font-face{font-family:DM;src:url(data:font/woff2;base64,${b64(FONTS + "/dm-sans/files/dm-sans-latin-wght-normal.woff2")}) format("woff2");font-weight:100 1000}
*{margin:0;box-sizing:border-box}html,body{background:transparent}
body{width:1080px;height:1920px;overflow:hidden;font-family:DM,"Noto Color Emoji"}
.s{position:relative;width:1080px;height:1920px}
.flag{position:absolute;left:0;right:0;top:0;height:30px;display:flex}.flag i{flex:1}
.cap{position:absolute;left:60px;right:60px;bottom:290px;display:flex;justify-content:center}
.cap span{background:#FFD23F;color:#141414;font-family:Bric,"Noto Color Emoji";font-weight:800;font-size:84px;line-height:1.08;letter-spacing:-2px;text-align:center;padding:26px 44px;border-radius:36px;box-shadow:0 20px 50px rgba(0,0,0,.35)}
.num{position:absolute;top:70px;right:60px;background:rgba(0,0,0,.55);color:#fff;font-weight:800;font-size:38px;padding:10px 24px;border-radius:999px}
.bar{position:absolute;left:0;right:0;bottom:0;height:200px;display:flex;align-items:center;justify-content:space-between;padding:0 70px;background:rgba(0,0,0,.88);color:#fff;font-family:Bric;font-weight:800;font-size:60px}
.bar span{display:flex;align-items:center;gap:20px}.bar img{width:92px;height:92px;border-radius:22px;box-shadow:0 0 0 5px #fff}
.bar b{background:#FFD23F;color:#141414;padding:16px 34px;border-radius:999px;font-size:50px}
.end{display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:120px 70px;background:#0D6B3F;color:#fff}
.end img{width:320px;height:320px;border-radius:76px;box-shadow:0 0 0 14px #fff;margin-bottom:50px}
.end h1{font-family:Bric;font-weight:800;font-size:150px;letter-spacing:-4px}
.end .cta{margin-top:60px;background:#FFD23F;color:#141414;font-family:Bric,"Noto Color Emoji";font-weight:800;font-size:84px;padding:40px 64px;border-radius:999px;line-height:1.05}
.end p{font-size:56px;font-weight:700;margin-top:40px}`;
const flag = `<div class="flag"><i style="background:#0D6B3F"></i><i style="background:#C8262F"></i><i style="background:#1B1B1B"></i><i style="background:#E57B1E"></i></div>`;
const bar = `<div class="bar"><span><img src="${logo}">Msika</span><b>getmsika.com</b></div>`;
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const sh = (c) => execSync(c, { stdio: ["ignore", "ignore", "inherit"] });

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const files = fs.readdirSync(IMG);
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const page = async (html, file, transparent) => {
    await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}</body></html>`);
    await pg.waitForTimeout(120); await pg.screenshot({ path: file, omitBackground: transparent });
  };
  const clips = [];
  for (const [i, s] of scenes.entries()) {
    const n = String(i + 1).padStart(2, "0");
    const photo = files.find((f) => f.startsWith(n + "."));
    if (!photo) throw new Error(`Missing image for scene ${n} (run images.mjs)`);
    const over = `${OUT}/o${n}.png`, clip = `${OUT}/c${n}.mp4`;
    await page(`<div class="s">${flag}<div class="cap"><span>${esc(s.caption)}</span></div>${bar}</div>`, over, true);
    const frames = Math.round(SEC * 30);
    // alternate slow zoom-in / zoom-out so cuts feel alive
    const z = i % 2 ? `'1.12-0.0016*on'` : `'1+0.0016*on'`;
    sh(`ffmpeg -y -loglevel error -loop 1 -framerate 30 -i ${IMG}/${photo} -loop 1 -framerate 30 -i ${over} -filter_complex "[0]scale=1188:2112:force_original_aspect_ratio=increase,crop=1188:2112,zoompan=z=${z}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,setsar=1[bg];[bg][1]overlay=0:0,format=yuv420p" -frames:v ${frames} -c:v libx264 -preset fast -crf 18 ${clip}`);
    clips.push(clip);
  }
  await page(`<div class="s end">${flag}<img src="${logo}"><h1>Msika</h1><div class="cta">POST YOUR FREE AD 👉<br>getmsika.com</div><p>Buy &amp; sell in Zambia 🇿🇲</p></div>`, `${OUT}/end.png`, false);
  sh(`ffmpeg -y -loglevel error -loop 1 -framerate 30 -i ${OUT}/end.png -vf "scale=1188:2112,zoompan=z='1+0.0008*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,setsar=1,format=yuv420p" -frames:v ${Math.round(END * 30)} -c:v libx264 -preset fast -crf 18 ${OUT}/cend.mp4`);
  clips.push(`${OUT}/cend.mp4`);
  await b.close();
  const total = scenes.length * SEC + END;
  sh(`python3 ${path.join(ROOT, "marketing/reels/music.py")} ${OUT}/music.wav ${BPM} ${total + 0.3} 77`);
  fs.writeFileSync(`${OUT}/list.txt`, clips.map((c) => `file '${c}'`).join("\n"));
  sh(`ffmpeg -y -loglevel error -f concat -safe 0 -i ${OUT}/list.txt -i ${OUT}/music.wav -map 0:v -map 1:a -c:v libx264 -pix_fmt yuv420p -preset medium -crf 21 -c:a aac -b:a 160k -af "afade=t=out:st=${(total - 1.2).toFixed(1)}:d=1.2" -shortest -movflags +faststart ${__dirname}/msika-gemini.mp4`);
  console.log("msika-gemini.mp4", total.toFixed(1) + "s");
})();
