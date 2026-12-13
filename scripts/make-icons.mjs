// アイコンSVGからPNGを書き出す（開発時に一度だけ実行: node scripts/make-icons.mjs）
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const svg = await readFile(path.join(root, "public/icons/icon.svg"), "utf8");
const browser = await chromium.launch();
const page = await browser.newPage();
const targets = [
  ["icon-192.png", 192, 1],
  ["icon-512.png", 512, 1],
  ["apple-touch-icon.png", 180, 1],
  ["icon-maskable-512.png", 512, 0.72],
];
for (const [name, size, scale] of targets) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:#10182b;display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px">
      <div style="width:${size * scale}px;height:${size * scale}px">${svg.replace("<svg ", '<svg width="100%" height="100%" ')}</div></body></html>`,
  );
  await page.screenshot({ path: path.join(root, "public/icons", name) });
}
await browser.close();
console.log("icons written");
