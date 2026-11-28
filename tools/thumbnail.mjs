// thumbnail.mjs <config.json> <out.jpg>
// Renders web/thumb.html with the config and saves a JPEG. Run from the project (ROOT = project dir).
// config: {
//   "size": [1280, 720],                      // or [1080, 1920] for a Shorts/Reels cover
//   "bg": "frames/f0450.jpg",                 // a still from the video (path under the project), optional
//   "bgFocus": [0.5, 0.4], "bgZoom": 1.0,     // which part of the still to keep
//   "bgBlur": 0.006,                          // background blur as a fraction of H (0 = sharp)
//   "title": "মাঝির এক প্রশ্নে পণ্ডিত চুপ!",     // 3-6 punchy Bangla words
//   "badge": "বাংলার লোককথা",                  // small red label above the title, optional
//   "chars": [ { "preset": "pandit", "expr": "shock", "x": 0.78, "y": 0.06, "h": 1.5, "flip": false, "rot": 4 } ],
//   "accent": "#FFD43B", "tilt": -3, "textBox": [x, y, w, h]   // fractions of the frame, optional
// }
// chars: preset from toon.js BN (or "outfit" overrides), expr from the FACE set, x = centre, y = top (fractions);
// h = figure height as a fraction of the frame height (1.4-1.7 crops to a big head-and-shoulders).
import { chromium } from "playwright";
import fs from "node:fs";
import { serve } from "./serve.mjs";
const [, , cfgPath, out] = process.argv;
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
const [W, H] = cfg.size ?? [1280, 720];
const { port, close } = await serve(process.env.ROOT || process.cwd());
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: W, height: H } });
pg.on("pageerror", (e) => { console.log("[pageerror]", e.message); process.exitCode = 1; });
if (cfg.bg && !cfg.bg.startsWith("/")) cfg.bg = "/" + cfg.bg;
await pg.goto(`http://127.0.0.1:${port}/web/thumb.html#${encodeURIComponent(JSON.stringify(cfg))}`);
await pg.waitForFunction("window.done === true", null, { timeout: 60000 });
const url = await pg.evaluate(() => document.getElementById("c").toDataURL("image/jpeg", 0.92));
fs.writeFileSync(out, Buffer.from(url.split(",")[1], "base64"));
await b.close(); close(); console.log("wrote", out, `${W}x${H}`);
