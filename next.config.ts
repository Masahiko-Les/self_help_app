import type { NextConfig } from "next";

// 完全な静的サイトとして出力する（サーバー処理・外部送信なし）。
// out/ に書き出され、Vercel でもそのまま配信できる。
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
