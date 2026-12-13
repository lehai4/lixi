"use client";

import { useEffect } from "react";

/** Đăng ký service worker (public/sw.js). Chỉ ở bản production để lúc dev không bị cache cũ làm rối. */
export function RegisterServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
