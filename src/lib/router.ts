"use client";

import { useSyncExternalStore } from "react";

/**
 * ハッシュ（#/dictionary など）で画面を切り替える小さなルーター。
 * 1枚のHTMLだけで全画面が動くため、オフラインでも確実に開ける。
 */

function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

function getHash() {
  return window.location.hash;
}

function getServerHash() {
  return "";
}

export function useRoute(): string[] {
  const hash = useSyncExternalStore(subscribe, getHash, getServerHash);
  return parseHash(hash);
}

export function parseHash(hash: string): string[] {
  return hash
    .replace(/^#\/?/, "")
    .split("/")
    .filter(Boolean)
    .map((s) => decodeURIComponent(s));
}

export function navigate(path: string, opts: { replace?: boolean } = {}) {
  const target = `#${path.startsWith("/") ? path : `/${path}`}`;
  if (opts.replace) {
    // history.replaceState は Next.js のルーターが内部状態として記録し、
    // 後で古いURLに戻してしまうことがあるため、通常のハッシュ移動（置き換え）を使う
    window.location.replace(target);
  } else {
    window.location.hash = target;
  }
}

export function href(path: string): string {
  return `#${path.startsWith("/") ? path : `/${path}`}`;
}
