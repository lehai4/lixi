"use client";

import { useSyncExternalStore } from "react";

/** Mã ngẫu nhiên cho trình duyệt này, để mỗi máy chỉ bốc được một bao. */
export function getDeviceId(): string {
  const KEY = "lixi:device";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

export interface StoredClaim {
  value: number;
  wish: string;
  claimedBy: string;
}

const EVENT = "lixi:storage";
const claimKey = (envelopeId: string) => `lixi:claim:${envelopeId}`;

export function saveClaim(envelopeId: string, claim: StoredClaim) {
  localStorage.setItem(claimKey(envelopeId), JSON.stringify(claim));
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Bao đã bốc trước đó trên máy này (null khi render ở server hoặc chưa bốc). */
export function useStoredClaim(envelopeId: string): StoredClaim | null {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(claimKey(envelopeId)),
    () => null,
  );
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredClaim;
  } catch {
    return null;
  }
}
