import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600", "800"],
});

// Link ảnh xem trước phải là URL đầy đủ. Vercel tự cấp tên miền production qua biến này.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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
