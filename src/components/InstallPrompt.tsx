"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/** Sự kiện Chrome/Edge/Android bắn ra khi web đủ điều kiện cài đặt. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "lixi:install-dismissed";
const noop = () => () => {};

function detect() {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const ua = navigator.userAgent;
  // iPadOS báo là Mac, nhận ra nhờ có màn hình cảm ứng.
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const dismissed = localStorage.getItem(DISMISS_KEY) === "1";
  return `${standalone ? 1 : 0}${ios ? 1 : 0}${dismissed ? 1 : 0}`;
}

/**
 * Mời người dùng cài app (đặt ở trang chủ).
 * - Chrome/Edge/Android: nút "Cài" gọi hộp thoại cài đặt của trình duyệt.
 * - iPhone/iPad (Safari không có hộp thoại): hướng dẫn bấm Chia sẻ → Thêm vào MH chính.
 * Ẩn khi đã mở dạng app hoặc người dùng đã bấm ×.
 */
export function InstallPrompt() {
  // Server render ra null; trình duyệt tự đọc lại nên không lệch khi hydrate.
  const env = useSyncExternalStore(noop, detect, () => null);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault(); // tự hiện nút của mình thay cho thanh mặc định
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!env || hidden) return null;
  const [standalone, ios, dismissed] = env.split("").map((c) => c === "1");
  if (standalone || dismissed) return null;
  if (!ios && !deferred) return null;

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setHidden(true);
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setHidden(true);
  }

  return (
    <div className="pop-up flex w-full items-center gap-3 rounded-2xl border-2 border-tet-gold bg-tet-cream p-3 text-tet-red-dark shadow-xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon-192.png" alt="" className="h-12 w-12 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-extrabold">Cài Lì xì về máy</p>
        {ios ? (
          <p>
            Bấm nút <b>Chia sẻ</b> <ShareIcon /> rồi chọn <b>Thêm vào MH chính</b>.
          </p>
        ) : (
          <p>Mở nhanh từ màn hình chính, như một app thật.</p>
        )}
      </div>
      {!ios && (
        <button onClick={install} className="rounded-xl bg-tet-red px-4 py-2 font-extrabold text-tet-gold">
          Cài
        </button>
      )}
      <button onClick={dismiss} aria-label="Đóng" className="px-1 text-xl opacity-60 hover:opacity-100">
        ×
      </button>
    </div>
  );
}

/** Biểu tượng nút Chia sẻ của Safari (hình vuông có mũi tên lên). */
function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" className="inline h-4 w-4 -translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 3v12M8 7l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" strokeLinecap="round" />
    </svg>
  );
}
