const { createRequire } = require("module");
const pw = createRequire("/home/user/msika/x.js")("playwright");
const fs = require("fs"); const { execSync } = require("child_process");
const V = require("./videos.cjs");
const NM = "/home/user/msika/node_modules/@fontsource-variable";
const b64 = (f) => fs.readFileSync(f).toString("base64");
const logo = "data:image/svg+xml;base64," + b64("/home/user/msika/public/logo-mark.svg");
const css = `
@font-face{font-family:Bric;src:url(data:font/woff2;base64,${b64(NM+"/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2")}) format("woff2");font-weight:200 800}
@font-face{font-family:DM;src:url(data:font/woff2;base64,${b64(NM+"/dm-sans/files/dm-sans-latin-wght-normal.woff2")}) format("woff2");font-weight:100 1000}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;font-family:DM,"Noto Color Emoji"}
.s{position:relative;width:1080px;height:1920px;display:flex;flex-direction:column;justify-content:center;padding:180px 80px 300px;overflow:hidden;color:#fff}
.flag{position:absolute;left:0;right:0;top:0;height:30px;display:flex}.flag i{flex:1}
.bar{position:absolute;left:0;right:0;bottom:0;height:200px;display:flex;align-items:center;justify-content:space-between;padding:0 70px;background:rgba(0,0,0,.88);color:#fff;font-family:Bric;font-weight:800;font-size:60px}
.bar span{display:flex;align-items:center;gap:20px}.bar img{width:92px;height:92px;border-radius:22px;box-shadow:0 0 0 5px #fff}
.bar b{background:#FFD23F;color:#141414;padding:16px 34px;border-radius:999px;font-size:50px}
.hook{font-family:Bric,"Noto Color Emoji";font-weight:800;font-size:190px;line-height:.95;letter-spacing:-6px;text-align:center}
h1{font-family:Bric,"Noto Color Emoji";font-weight:800;font-size:150px;line-height:.98;letter-spacing:-4px}
h2{font-family:Bric,"Noto Color Emoji";font-weight:800;font-size:96px;line-height:1.02;letter-spacing:-2px}
.light h2,.light h1{color:#141414}
.hl{background:#FFD23F;color:#141414;padding:0 22px;border-radius:24px}.g{color:#0D6B3F}
.its{display:flex;flex-direction:column;gap:40px;margin-top:80px;min-height:900px}
.it{display:flex;align-items:center;gap:34px;background:#fff;border-radius:40px;padding:26px 40px;box-shadow:0 18px 40px rgba(0,0,0,.15);color:#141414}
.it .e{font-size:120px}.it .n{flex:1;font-size:66px;font-weight:800}
.it .pr{background:#C8262F;color:#fff;font-family:Bric;font-weight:800;font-size:66px;padding:14px 30px;border-radius:24px;transform:rotate(-4deg)}
.tot{white-space:nowrap;font-family:Bric;font-weight:800;font-size:210px;letter-spacing:-8px;color:#FFD23F;text-align:center;line-height:1}
.nos{display:flex;flex-direction:column;gap:60px;align-items:flex-start}
.no{font-family:Bric,"Noto Color Emoji";font-weight:800;font-size:140px}.no s{text-decoration-thickness:14px;text-decoration-color:#FFD23F}
.burst{align-self:center;display:grid;place-items:center;width:700px;height:700px;border-radius:50%;background:#FFD23F;color:#141414;font-family:Bric;font-weight:800;font-size:260px;letter-spacing:-8px;transform:rotate(-8deg);margin-top:60px;box-shadow:0 0 0 34px rgba(255,210,63,.35)}
.cd{font-family:Bric;font-weight:800;font-size:700px;line-height:.85;text-align:center;letter-spacing:-20px}
.town{font-family:Bric,"Noto Color Emoji";font-weight:800;font-size:165px;white-space:nowrap;letter-spacing:-6px;text-align:center}
.chat{display:flex;flex-direction:column;gap:34px;margin-top:70px}
.bub{max-width:820px;padding:38px 48px;border-radius:48px;font-size:62px;font-weight:700;line-height:1.2}
.me{align-self:flex-end;background:#0D6B3F;color:#fff;border-bottom-right-radius:12px}
.th{align-self:flex-start;background:#fff;color:#141414;border-bottom-left-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.12)}
.duo{display:flex;flex-direction:column;gap:30px}.e2{font-size:300px;line-height:1}
.end{justify-content:center;align-items:center;text-align:center;padding:120px 70px}
.end img{width:320px;height:320px;border-radius:76px;box-shadow:0 0 0 14px #fff;margin-bottom:50px}
.end .cta{margin-top:60px;background:#FFD23F;color:#141414;font-family:Bric;font-weight:800;font-size:84px;padding:40px 64px;border-radius:999px;line-height:1.05}
.end p{font-size:56px;font-weight:700;margin-top:40px}
`;
const flag = `<div class="flag"><i style="background:#0D6B3F"></i><i style="background:#C8262F"></i><i style="background:#1B1B1B"></i><i style="background:#E57B1E"></i></div>`;
const bar = `<div class="bar"><span><img src="${logo}">Msika</span><b>getmsika.com</b></div>`;
const endCard = `<div class="s end" style="background:#0D6B3F">${flag}<img src="${logo}"><h1>Msika</h1><div class="cta">POST YOUR FREE AD 👉<br>getmsika.com</div><p>Buy &amp; sell in Zambia 🇿🇲</p></div>`;
const light = (bg) => ["#FFD23F", "#FFF7EE"].includes(bg);
(async () => {
  const only = process.argv[2];
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [key, v] of Object.entries(V)) {
    if (only && key !== only) continue;
    fs.mkdirSync(key, { recursive: true });
    const beat = 60 / v.bpm; const parts = []; let total = 0;
    for (const [i, f] of v.frames.entries()) {
      const html = f.end ? endCard : `<div class="s ${light(f.bg) ? "light" : ""}" style="background:${f.bg}">${flag}${f.h}${bar}</div>`;
      await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}</body></html>`);
      await pg.waitForTimeout(150); await pg.screenshot({ path: `${key}/${String(i).padStart(2, "0")}.png` });
      const d = f.b * beat; total += d;
      parts.push({ file: `${key}/${String(i).padStart(2, "0")}.png`, d, punch: f.punch });
    }
    execSync(`python3 /home/user/msika/marketing/reels/music.py ${key}/music.wav ${v.bpm} ${total + 0.2} ${v.seed}`);
    // each frame: short clip, punch-in zoom on accent frames, gentle drift otherwise; hard cuts on the beat
    const clips = parts.map((p, i) => {
      const n = Math.round(p.d * 30);
      const z = p.punch ? `'max(1,1.10-0.012*on)'` : `'1+0.0009*on'`;
      const out = `${key}/c${i}.mp4`;
      execSync(`ffmpeg -y -loglevel error -loop 1 -framerate 30 -i ${p.file} -vf "scale=1188:2112,zoompan=z=${z}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,setsar=1" -frames:v ${n} -c:v libx264 -pix_fmt yuv420p -preset fast -crf 18 ${out}`);
      return out;
    });
    fs.writeFileSync(`${key}/list.txt`, clips.map((c) => `file '${c.split("/")[1]}'`).join("\n"));
    execSync(`ffmpeg -y -loglevel error -f concat -safe 0 -i ${key}/list.txt -i ${key}/music.wav -map 0:v -map 1:a -c:v libx264 -pix_fmt yuv420p -preset medium -crf 21 -c:a aac -b:a 160k -shortest -movflags +faststart ${key}.mp4`);
    console.log(key, total.toFixed(1) + "s");
  }
  await b.close();
})();
