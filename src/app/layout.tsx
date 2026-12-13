import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600", "800"],
});

export const metadata: Metadata = {
  title: "Lì xì online 🧧",
  description: "Tạo phong bao lì xì, gửi link cho bạn bè, lắc để bốc lộc đầu năm.",
};

export const viewport: Viewport = {
  themeColor: "#b50d26",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${beVietnam.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col items-center px-4 py-10">{children}</body>
    </html>
  );
}
