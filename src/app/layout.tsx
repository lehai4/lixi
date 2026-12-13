import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { RegisterServiceWorker } from "@/components/RegisterServiceWorker";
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
  applicationName: "Lì xì online",
  title: "Lì xì online 🧧",
  description: "Tạo phong bao lì xì, gửi link cho bạn bè, lắc để bốc lộc đầu năm.",
  // iPhone: mở toàn màn hình khi thêm vào màn hình chính, tên hiện dưới icon là "Lì xì".
  appleWebApp: {
    capable: true,
    title: "Lì xì",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#b50d26",
  // Cho nền đỏ tràn ra sau tai thỏ; phần nội dung được đẩy xuống bằng safe-area bên dưới.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${beVietnam.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col items-center px-4 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]">
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
