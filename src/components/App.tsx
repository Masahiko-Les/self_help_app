"use client";

import { useEffect } from "react";
import { DictionaryScreen } from "@/components/screens/DictionaryScreen";
import { HelpScreen } from "@/components/screens/HelpScreen";
import { LetterScreen } from "@/components/screens/LetterScreen";
import { SettingsScreen } from "@/components/screens/SettingsScreen";
import { BottomNav, NightSky } from "@/components/ui";
import { useRoute } from "@/lib/router";
import { StoreProvider, useStore } from "@/lib/store";

export function App() {
  return (
    <StoreProvider>
      <NightSky />
      <Shell />
    </StoreProvider>
  );
}

function Shell() {
  const route = useRoute();
  const { data, ready, saveFailed } = useStore();
  const top = route[0] ?? "";
  const routeKey = route.join("/");

  // 文字サイズ設定
  useEffect(() => {
    document.documentElement.dataset.fontScale = data.settings.fontScale;
  }, [data.settings.fontScale]);

  // 画面が変わったら先頭から表示
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [routeKey]);

  // オフライン対応（本番ビルドのみ）
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  const active = top === "dictionary" ? "dictionary" : top === "settings" ? "settings" : top === "help" ? "" : "letters";

  let screen;
  if (top === "dictionary") screen = <DictionaryScreen route={route} />;
  else if (top === "settings") screen = <SettingsScreen route={route} />;
  else if (top === "help") screen = <HelpScreen />;
  else screen = <LetterScreen openId={top === "letter" ? route[1] : undefined} />;

  return (
    <>
      {saveFailed && (
        <div role="alert" className="fixed inset-x-0 top-0 z-50 bg-[#7a4a48] px-4 py-2 text-center text-[13px] text-ivory" style={{ paddingTop: "calc(var(--safe-top) + 8px)" }}>
          保存できませんでした。端末の空き容量やブラウザの設定（プライベートモードなど）をご確認ください。
        </div>
      )}
      {top === "" || top === "letter" ? (
        <main>{screen}</main>
      ) : (
        <main
          key={routeKey}
          className="fade-in mx-auto min-h-[100dvh] max-w-[520px]"
          style={{ paddingBottom: "calc(var(--nav-h) + var(--safe-bottom) + 24px)" }}
        >
          {/* 端末内のデータを読み込むまで、入力画面などは表示しない（1フレーム程度） */}
          {ready ? screen : null}
        </main>
      )}
      <BottomNav active={active} />
    </>
  );
}
