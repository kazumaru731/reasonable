import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "商品価格比較アプリ",
  description: "バーコードをスキャンして最安値を見つけよう",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
