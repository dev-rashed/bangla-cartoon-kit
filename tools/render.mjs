// render.mjs <outDir> "<frames>"   frames: "0-299" | "5,40,90" | "0-299:10" (every 10th)
// env: RESUME=1 skip existing, SCALE=0.5 for quick drafts, ROOT=project dir (default cwd, must contain web/ and vendor/)
import { chromium } from "playwright";
import fs from "node:fs";
import { serve } from "./serve.mjs";
const [, , out = "frames", spec = "0"] = process.argv;
const parse = (s) => s.split(",").flatMap((p) => { const [r, st] = p.split(":"); const [a, b] = r.split("-").map(Number); const o = []; for (let f = a; f <= (b ?? a); f += +(st || 1)) o.push(f); return o; });
fs.mkdirSync(out, { recursive: true });
const { port, close } = await serve(process.env.ROOT || process.cwd());
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-sandbox"] });
const scale = +(process.env.SCALE || 1);
const pg = await b.newPage({ viewport: { width: Math.round(1080 * scale), height: Math.round(1920 * scale) } });
pg.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.log("[page]", m.text()); });
pg.on("pageerror", (e) => { console.log("[pageerror]", e.message); process.exitCode = 1; });
await pg.goto(`http://127.0.0.1:${port}/web/index.html?scale=${scale}`);
await pg.waitForFunction("window.ready === true", null, { timeout: 300000 });
const total = await pg.evaluate(() => window.TOTAL);
let frames = spec === "all" ? parse(`0-${total - 1}`) : parse(spec);
if (process.env.RESUME) frames = frames.filter((f) => !fs.existsSync(`${out}/f${String(f).padStart(4, "0")}.jpg`));
const t0 = Date.now();
for (const [i, f] of frames.entries()) {
  const url = await pg.evaluate((f) => { window.renderFrame(f); return document.getElementById("c").toDataURL("image/jpeg", 0.95); }, f);
  fs.writeFileSync(`${out}/f${String(f).padStart(4, "0")}.jpg`, Buffer.from(url.split(",")[1], "base64"));
  if (i % 10 === 0 || i === frames.length - 1) console.log(`frame ${f} (${i + 1}/${frames.length}) ${((Date.now() - t0) / (i + 1) / 1000).toFixed(1)} s/frame`);
}
await b.close(); close();
