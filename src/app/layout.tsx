import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI IDP - 개인 역량 개발 플랜",
  description: "AI 기반 개인 역량 개발 계획 시스템",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  );
}
