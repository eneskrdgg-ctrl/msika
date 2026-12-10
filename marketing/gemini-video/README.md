# Msika promo video made with Gemini

1. `brief.md` – the story Claude wrote for the video.
2. `node scenes.mjs` – Gemini (text model) turns the brief into 20 scenes → `scenes.gemini.json`.
   Claude reviewed and edited them → `scenes.json` (captions shortened, facts checked).
3. `node images.mjs` – Gemini's image model draws the 20 scenes → `img/01.png … img/20.png`
   (skips images already drawn; `node images.mjs 7` redraws scene 7). Needs billing on the Google key.
4. `node build.cjs` – photos + captions + Msika bar + end card + synthesized music → `msika-gemini.mp4`.

Key: in cloud sessions the proxy injects it (run node with `NODE_USE_ENV_PROXY=1`); elsewhere set `GEMINI_API_KEY`.
Fonts: `npm ci` at the repo root, or set `FONTS_DIR` to a folder holding @fontsource-variable/{bricolage-grotesque,dm-sans}.
