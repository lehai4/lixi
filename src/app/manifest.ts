import type { MetadataRoute } from "next";

/** Web App Manifest: cho phép "cài" web về màn hình chính như một app. Phục vụ ở /manifest.webmanifest. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Lì xì online",
    short_name: "Lì xì",
    description: "Gói phong bao lì xì, gửi link cho bạn bè, lắc điện thoại để bốc lộc đầu năm.",
    lang: "vi",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#b50d26",
    theme_color: "#b50d26",
    categories: ["entertainment", "lifestyle"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      {
        name: "Tạo phong bao mới",
        short_name: "Tạo bao",
        url: "/",
        icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
