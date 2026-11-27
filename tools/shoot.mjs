// shoot.mjs <page.html relative to kit/web or project web> <out.png> [w h]: screenshot a test page (character sheets etc.)
import { chromium } from "playwright";
import { serve } from "./serve.mjs";
const [, , page, out, w = "2100", h = "2100"] = process.argv;
const { port, close } = await serve(process.env.ROOT || process.cwd());
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const pg = await b.newPage({ viewport: { width: +w, height: +h } });
pg.on("console", (m) => console.log("[page]", m.text())); pg.on("pageerror", (e) => console.log("[pageerror]", e.message));
await pg.goto(`http://127.0.0.1:${port}/${page}`);
await pg.waitForFunction("window.done === true", null, { timeout: 120000 });
await pg.evaluate(() => document.fonts.ready);
await pg.locator("canvas").first().screenshot({ path: out });
await b.close(); close(); console.log("wrote", out);
