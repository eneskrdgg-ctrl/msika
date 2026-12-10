// Step 1: Claude's brief -> Gemini proposes 20 scenes -> scenes.json (then reviewed by hand).
import fs from "fs";
import { chat } from "./gemini.mjs";

const brief = fs.readFileSync(new URL("./brief.md", import.meta.url), "utf8");
const msg = await chat("gemini-3.5-flash", [
  { role: "user", content: brief + `

Return ONLY a JSON array of exactly 20 objects:
{"caption": "<on-screen English text, max 6 words, may end with one emoji>",
 "prompt": "<detailed image prompt for an image model: photorealistic, vertical 9:16, subject, setting in Zambia, light, camera angle. The image itself must contain NO text, letters, logos or phone-screen UI.>"}` },
], { response_format: { type: "json_object" } });

let text = msg.content.trim().replace(/^```json\s*|```$/g, "");
let scenes = JSON.parse(text);
if (!Array.isArray(scenes)) scenes = Object.values(scenes).find(Array.isArray);
if (!scenes || scenes.length !== 20) throw new Error(`Expected 20 scenes, got ${scenes?.length}`);
fs.writeFileSync(new URL("./scenes.gemini.json", import.meta.url), JSON.stringify(scenes, null, 2));
console.log(scenes.map((s, i) => `${i + 1}. ${s.caption}\n   ${s.prompt}`).join("\n"));
