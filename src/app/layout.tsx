import type { Metadata, Viewport } from "next";
import { Noto_Serif_JP } from "next/font/google";
import "./globals.css";

// ビルド時にフォントを取得してアプリと一緒に配信する（外部への通信は発生しない）
const notoSerifJP = Noto_Serif_JP({
  weight: ["400", "500", "600"],
  variable: "--font-noto-serif-jp",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "死にたい時の自助アプリ",
  description:
    "心が穏やかな時の自分が、苦しんでいる未来の自分を助けるためのアプリ。データはこの端末の中だけに保存されます。",
  manifest: "/manifest.webmanifest",
  applicationName: "自助アプリ",
  appleWebApp: {
    capable: true,
    title: "自助アプリ",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  robots: { index: false, follow: false },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#10182b",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" className={notoSerifJP.variable}>
      <body>{children}</body>
    </html>
  );
}
