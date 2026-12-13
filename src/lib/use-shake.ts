"use client";

import { useEffect, useRef } from "react";

type MotionWithPermission = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

/**
 * Xin quyền đọc cảm biến chuyển động. iOS bắt buộc gọi hàm này
 * trong một lần bấm của người dùng; Android thì không cần.
 */
export async function requestMotionPermission(): Promise<boolean> {
  if (typeof window === "undefined" || !("DeviceMotionEvent" in window)) return false;
  const DM = DeviceMotionEvent as MotionWithPermission;
  if (typeof DM.requestPermission === "function") {
    try {
      return (await DM.requestPermission()) === "granted";
    } catch {
      return false;
    }
  }
  return true;
}

/** Gọi `onShake` khi người dùng lắc mạnh điện thoại. */
export function useShake(enabled: boolean, onShake: () => void, threshold = 30) {
  const cb = useRef(onShake);
  useEffect(() => {
    cb.current = onShake;
  });

  useEffect(() => {
    if (!enabled) return;
    let last = 0;
    function handle(e: DeviceMotionEvent) {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const force = Math.abs(a.x ?? 0) + Math.abs(a.y ?? 0) + Math.abs(a.z ?? 0);
      const now = Date.now();
      if (force > threshold && now - last > 1000) {
        last = now;
        cb.current();
      }
    }
    window.addEventListener("devicemotion", handle);
    return () => window.removeEventListener("devicemotion", handle);
  }, [enabled, threshold]);
}
