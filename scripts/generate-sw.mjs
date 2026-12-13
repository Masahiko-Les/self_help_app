// next build 後に実行し、out/ の全ファイルを事前キャッシュする Service Worker を生成する。
// これにより、一度開いた後は通信がなくても全画面を利用できる。
import { createHash } from "node:crypto";
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const outDir = path.resolve(process.cwd(), "out");

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

const all = await walk(outDir);
const hash = createHash("sha256");
const precache = [];
for (const file of all.sort()) {
  const rel = "/" + path.relative(outDir, file).split(path.sep).join("/");
  if (rel === "/sw.js") continue;
  // フォントは文字ごとに分割された多数のファイルなので、使われた分だけ実行時にキャッシュする
  if (/\.(woff2?|ttf|otf)$/.test(rel)) continue;
  // RSC用の .txt は、ハッシュルーティングの本アプリでは不要
  if (rel.endsWith(".txt") && rel !== "/robots.txt") continue;
  hash.update(rel);
  hash.update(await readFile(file));
  precache.push(rel === "/index.html" ? "/" : rel);
}
const version = hash.digest("hex").slice(0, 12);

const sw = `/* 自動生成ファイル（scripts/generate-sw.mjs） */
const VERSION = ${JSON.stringify(version)};
const PRECACHE = "precache-" + VERSION;
const RUNTIME = "runtime-v1";
const FILES = ${JSON.stringify(precache, null, 2)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(PRECACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== PRECACHE && k !== RUNTIME).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // ページ本体：ネットワークを短時間だけ試し、だめならキャッシュ（苦しい時に待たせない）
  if (req.mode === "navigate") {
    event.respondWith(
      Promise.race([fetch(req), timeout(2500)])
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(PRECACHE).then((c) => c.put("/", copy));
          }
          return res;
        })
        .catch(() =>
          caches.match("/", { ignoreSearch: true }).then((r) => r || caches.match("/index.html")),
        ),
    );
    return;
  }

  // それ以外：キャッシュ優先、なければ取得して保存
  event.respondWith(
    caches.match(req, { ignoreSearch: url.pathname.startsWith("/_next/static/") }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res.ok && (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/"))) {
          const copy = res.clone();
          caches.open(RUNTIME).then((c) => c.put(req, copy));
        }
        return res;
      });
    }),
  );
});
`;

await writeFile(path.join(outDir, "sw.js"), sw);
const size = (await stat(path.join(outDir, "sw.js"))).size;
console.log(`sw.js generated: ${precache.length} files precached, version ${version} (${size} bytes)`);
