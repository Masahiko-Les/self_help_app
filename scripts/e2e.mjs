// 動作確認：npm run build && node scripts/e2e.mjs
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";

const root = path.resolve(process.cwd(), "out");
const shots = path.resolve(process.env.SHOT_DIR || "screenshots");
await mkdir(shots, { recursive: true });
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon" };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  try {
    const buf = await readFile(path.join(root, p));
    res.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" });
    res.end(buf);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(4174, r));
const base = "http://localhost:4174/";

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const step = (s) => console.log("✓", s);
// リンクをタップした時と同じく、ハッシュを書き換えて画面を移動する
const nav = (h) => page.evaluate((h) => { location.hash = h; }, h);

await page.goto(base);
await page.getByText("過去の私からの手紙").first().waitFor();
await page.getByText("手紙 1 / 1").waitFor();
step("起動直後に手紙が表示される");

// 手紙を2通追加
for (const [title, body] of [["二通目", "ゆっくり息をしよう。"], ["三通目", "夜は必ず明ける。\n".repeat(30)]]) {
  await nav("/settings/letters/new");
  await page.getByLabel("タイトル").fill(title);
  await page.getByLabel("本文").fill(body);
  await page.getByRole("button", { name: "保存する" }).click();
  await page.getByText(title).first().waitFor();
}
step("手紙の新規作成");

await nav("/");
await page.getByText("手紙 1 / 3").waitFor();
await page.getByRole("button", { name: "次の手紙" }).click();
await page.getByText("手紙 2 / 3").waitFor();
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(shots, "e2e_carousel_2of3.png") });
step("矢印で切り替え");

// スワイプ相当（横スクロール）
await page.locator(".letter-track").evaluate((el) => el.scrollBy({ left: el.clientWidth, behavior: "auto" }));
await page.getByText("手紙 3 / 3").waitFor();
step("横スクロール（スワイプ）で切り替え");

// 手紙をタップすると全画面表示
await page.waitForTimeout(400);
await page.getByRole("button", { name: "「三通目」を全画面で読む" }).click();
const dialog = page.getByRole("dialog", { name: "三通目" });
await dialog.waitFor();
assert.ok(page.url().includes("#/letter/"));
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(shots, "e2e_fullscreen.png") });
await page.getByRole("button", { name: "閉じる" }).click();
await dialog.waitFor({ state: "hidden" });
await page.getByText("手紙 3 / 3").waitFor();
await page.getByRole("button", { name: "「三通目」を全画面で読む" }).click();
await dialog.waitFor();
await page.goBack();
await dialog.waitFor({ state: "hidden" });
await page.getByText("手紙 3 / 3").waitFor();
// 隣の手紙を押した時は、その手紙へ移動するだけ
await page.locator('[aria-label="「二通目」を全画面で読む"]').click({ position: { x: 5, y: 100 }, force: true });
await page.getByText("手紙 2 / 3").waitFor();
assert.equal(await page.getByRole("dialog").count(), 0);
step("タップで全画面表示・閉じる／戻るで元の手紙に戻る・隣の手紙は切り替えのみ");

// 長い手紙が縦スクロールでき、相談ボタンが画面内にある
const helpBox = await page.getByRole("link", { name: "今すぐ人の助けを借りる" }).boundingBox();
assert.ok(helpBox && helpBox.y + helpBox.height <= 844 - 64, "相談ボタンが画面内");
const scrollable = await page.locator("article.parchment > div").nth(2).evaluate((el) => el.scrollHeight > el.clientHeight);
assert.ok(scrollable, "長い手紙は縦スクロール");
step("長い手紙でも相談ボタンが見える／縦スクロール可能");

// 並べ替え・起動時の手紙
await nav("/settings/letters");
await page.getByText("起動時に最初に表示").first().waitFor();
await page.getByRole("button", { name: "上へ移動" }).nth(2).click();
await page.getByRole("radio", { name: "起動時に最初に表示" }).nth(1).click();
await page.goto(base);
await page.reload();
await page.getByText("手紙 2 / 3").waitFor();
assert.equal(await page.locator("article.parchment h2").nth(1).textContent(), "三通目");
step("並べ替え・起動時の手紙・再読み込み後もデータ保持");

// 自助メモ：登録・お気に入り・編集・削除
await nav("/dictionary/coping/new");
await page.getByRole("button", { name: "散歩" }).click();
await page.getByLabel("具体的な内容").fill("近所の川沿いを15分歩く");
await page.getByRole("button", { name: "保存する" }).click();
await page.getByText("近所の川沿いを15分歩く").waitFor();
await page.getByRole("button", { name: "お気に入り" }).click();
await nav("/dictionary/coping");
await page.getByText("登録 2 件").waitFor();
const first = await page.locator("li a").first().textContent();
assert.ok(first.includes("散歩"), "お気に入りが先頭");
await page.locator("li a").first().click();
await page.getByRole("button", { name: "編集" }).click();
await page.getByLabel("対処法の名称").fill("夕方の散歩");
await page.getByRole("button", { name: "保存する" }).click();
await page.getByText("夕方の散歩").first().waitFor();
await page.getByRole("button", { name: "削除" }).click();
await page.getByRole("button", { name: "削除する" }).click();
await page.getByText("登録 1 件").waitFor();
step("自助メモの登録・お気に入り優先・編集・削除");

// できたことメモ
await nav("/dictionary/accomplishments/new");
await page.getByRole("button", { name: "朝、起きられた" }).click();
await page.getByLabel("自分にかけたい言葉・感じたこと").fill("よくがんばった");
await page.getByRole("button", { name: "保存する" }).click();
await page.getByText("よくがんばった").waitFor();
await nav("/dictionary");
await page.getByText("できたことメモ").waitFor();
step("できたことメモの登録");

// 相談先の登録
await nav("/settings/contacts");
await page.getByRole("button", { name: "追加" }).first().click();
await page.getByLabel("名前").fill("姉");
await page.getByLabel("電話番号").first().fill("090-0000-0000");
await nav("/help");
await page.getByRole("link", { name: "090-0000-0000 に電話する" }).waitFor();
assert.equal(await page.getByRole("link", { name: "119 に電話する" }).getAttribute("href"), "tel:119");
step("頼れる人の登録と相談先画面での表示");

// エクスポート → 全削除 → インポート
await nav("/settings");
const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /バックアップを書き出す/ }).click()]);
const backupPath = path.join(shots, "backup.json");
await dl.saveAs(backupPath);
const backup = JSON.parse(await readFile(backupPath, "utf8"));
assert.equal(backup.data.letters.length, 3);
await page.getByRole("button", { name: "すべてのデータを削除する" }).click();
await page.getByRole("button", { name: "すべて削除する" }).click();
await nav("/");
await page.getByText("まだ手紙がありません。").waitFor();
await nav("/help");
await page.getByRole("link", { name: "119 に電話する" }).waitFor();
step("全データ削除（確認ダイアログ）・未登録でも相談先は利用可能");
await nav("/settings");
await page.locator('input[type="file"]').setInputFiles(backupPath);
await page.getByRole("button", { name: "読み込む", exact: true }).click();
await nav("/");
await page.getByText("手紙 2 / 3").waitFor();
step("バックアップの書き出し・読み込み");

// オフライン
await page.goto(base);
await page.evaluate(() => navigator.serviceWorker.ready);
await page.reload();
await page.waitForTimeout(500);
await ctx.setOffline(true);
await page.reload();
await page.getByText("手紙 2 / 3").waitFor();
await nav("/help");
await page.getByText("#いのちSOS").waitFor();
await nav("/dictionary/experiences");
await page.getByText("ランニングで心が穏やかになった日").waitFor();
await ctx.setOffline(false);
step("オフラインで再読み込みしても全画面を利用可能");

assert.deepEqual(errors, [], "ページエラーなし");
console.log("\nすべての確認に合格しました");
await browser.close();
server.close();
