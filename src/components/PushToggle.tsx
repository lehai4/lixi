"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { readJson } from "@/lib/read-json";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const noop = () => () => {};

type Support = "ok" | "ios-install" | "unsupported";
type State = "checking" | "off" | "on" | "denied" | "busy" | "no-sw";

function detectSupport(): Support {
  const hasPush = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (hasPush) return "ok";
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  // iPhone chỉ cho thông báo đẩy khi web đã được thêm vào màn hình chính (iOS 16.4+).
  return ios ? "ios-install" : "unsupported";
}

const flagKey = (id: string) => `lixi:push:${id}`;

/** Khoá công khai VAPID dạng base64url → mảng byte cho pushManager.subscribe. */
function urlBase64ToUint8Array(base64: string) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function getRegistration(): Promise<ServiceWorkerRegistration | null> {
  return (await navigator.serviceWorker.getRegistration()) ?? null;
}

/**
 * Nút "Báo cho tôi khi có người bốc" ở trang kết quả.
 * Một trình duyệt có một đăng ký push duy nhất; mỗi phong bao bật/tắt riêng ở server.
 */
export function PushToggle({ envelopeId, adminKey }: { envelopeId: string; adminKey: string }) {
  const support = useSyncExternalStore(noop, detectSupport, () => null);
  const [state, setState] = useState<State>("checking");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (support !== "ok") return;
    let cancelled = false;
    (async () => {
      const reg = await getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      if (cancelled) return;
      if (!reg) return setState("no-sw");
      if (Notification.permission === "denied") return setState("denied");
      const on = !!sub && localStorage.getItem(flagKey(envelopeId)) === sub.endpoint;
      setState(on ? "on" : "off");
    })();
    return () => {
      cancelled = true;
    };
  }, [support, envelopeId]);

  if (!VAPID_PUBLIC_KEY || !support || support === "unsupported") return null;

  if (support === "ios-install") {
    return (
      <Box>
        🔔 Muốn nhận thông báo khi có người bốc? Trên iPhone, hãy <b>cài app</b> trước (Chia sẻ → Thêm vào MH
        chính), rồi mở trang kết quả từ app.
      </Box>
    );
  }

  async function enable() {
    setError(null);
    setState("busy");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "denied" : "off");
        return;
      }
      const reg = await getRegistration();
      if (!reg) return setState("no-sw");
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY!),
        }));
      const res = await fetch(`/api/envelopes/${envelopeId}/push`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key: adminKey, subscription: sub.toJSON() }),
      });
      if (!res.ok) throw new Error((await readJson(res)).error ?? "Không bật được thông báo");
      localStorage.setItem(flagKey(envelopeId), sub.endpoint);
      setState("on");
    } catch (err) {
      setError((err as Error).message);
      setState("off");
    }
  }

  async function disable() {
    setError(null);
    setState("busy");
    try {
      const sub = await (await getRegistration())?.pushManager.getSubscription();
      if (sub) {
        await fetch(`/api/envelopes/${envelopeId}/push`, {
          method: "DELETE",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ key: adminKey, endpoint: sub.endpoint }),
        });
      }
      localStorage.removeItem(flagKey(envelopeId));
      setState("off");
    } catch (err) {
      setError((err as Error).message);
      setState("on");
    }
  }

  if (state === "checking") return null;

  if (state === "no-sw") {
    return (
      <Box>
        🔔 Thông báo đẩy chỉ chạy ở bản đã deploy (hoặc <code>npm run build && npm start</code>). Tải lại trang thử
        nhé.
      </Box>
    );
  }

  if (state === "denied") {
    return (
      <Box>
        🔕 Trình duyệt đang chặn thông báo của trang này. Vào cài đặt trang (biểu tượng ổ khoá cạnh địa chỉ) để cho
        phép lại.
      </Box>
    );
  }

  const on = state === "on";
  return (
    <Box>
      <div className="flex items-center gap-3">
        <p className="flex-1">
          {on ? "🔔 Sẽ báo cho bạn mỗi khi có người bốc bao." : "🔔 Báo cho tôi khi có người bốc bao"}
        </p>
        <button
          onClick={on ? disable : enable}
          disabled={state === "busy"}
          className={`shrink-0 rounded-xl px-4 py-2 font-extrabold disabled:opacity-60 ${on ? "border-2 border-tet-gold text-tet-gold" : "bg-tet-gold text-tet-red-dark"}`}
        >
          {state === "busy" ? "..." : on ? "Tắt" : "Bật"}
        </button>
      </div>
      {error && <p className="mt-2 font-semibold">{error}</p>}
    </Box>
  );
}

function Box({ children }: { children: React.ReactNode }) {
  return <div className="w-full rounded-2xl bg-white/10 p-4 text-sm">{children}</div>;
}
