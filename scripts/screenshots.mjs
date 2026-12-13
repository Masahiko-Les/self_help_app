// 画面確認用：out/ を配信し、主要画面のスクリーンショットを撮る
// 使い方: npm run build && npm run screenshots
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(process.cwd(), "out");
const shotDir = path.resolve(process.cwd(), process.env.SHOT_DIR || "screenshots");
await mkdir(shotDir, { recursive: true });

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon", ".txt": "text/plain" };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  try {
    const buf = await readFile(path.join(root, p));
    res.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" });
    res.end(buf);
  } catch {
    res.writeHead(404);
    res.end("not found");
  }
});
await new Promise((r) => server.listen(4173, r));
const base = "http://localhost:4173/";

const browser = await chromium.launch();
const widths = (process.env.WIDTHS || "390").split(",").map(Number);
const routes = (process.env.ROUTES || "/,/dictionary,/dictionary/coping,/dictionary/experiences/sample-experience,/dictionary/words/new,/settings,/settings/letters,/help").split(",");

for (const width of widths) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "ja-JP" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.error("PAGE ERROR", e.message));
  page.on("console", (m) => m.type() === "error" && console.error("CONSOLE", m.text()));
  for (const r of routes) {
    await page.goto(base + "#" + r);
    await page.waitForTimeout(700);
    await page.evaluate(() => document.fonts.ready);
    const name = `${width}${r.replace(/\//g, "_") || "_top"}.png`;
    await page.screenshot({ path: path.join(shotDir, name), fullPage: process.env.FULL === "1" });
    console.log("shot", name);
  }
  await ctx.close();
}
await browser.close();
server.close();
