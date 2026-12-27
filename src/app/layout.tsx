import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "关西低价机票查询 · KIX / ITM / UKB 三天短途比价",
  description:
    "面向在日关西两人三天短途出行的低价机票查询与比价工具，支持 KIX/ITM/UKB 一键生成 Google Flights 链接、三天假期横向比价与签证核实提示。",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f6f6f3",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
