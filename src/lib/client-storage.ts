"use client";

import { useSyncExternalStore } from "react";

/**
 * Mọi thứ lưu trong localStorage của trình duyệt này.
 * Dùng useSyncExternalStore để server render ra null, rồi trình duyệt tự đọc lại,
 * nên không bị lệch khi hydrate.
 */

const EVENT = "lixi:storage";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function write(key: string, value: unknown) {
  if (value === null) localStorage.removeItem(key);
  else localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(EVENT));
}

function read<T>(key: string): T | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/** Đọc một khoá JSON. Trả về chuỗi gốc làm snapshot để React so sánh ổn định. */
function useStored<T>(key: string): T | null {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(key), () => null);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/* ---------- Mã thiết bị ---------- */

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

/* ---------- Bao đã bốc ---------- */

export interface StoredClaim {
  value: number;
  wish: string;
  claimedBy: string;
  /** Đã gửi số tài khoản cho người gửi (chỉ với phong bao tiền thật). */
  bankSent?: boolean;
}

const claimKey = (envelopeId: string) => `lixi:claim:${envelopeId}`;

export function saveClaim(envelopeId: string, claim: StoredClaim) {
  write(claimKey(envelopeId), claim);
}

/** Bao đã bốc trước đó trên máy này (null khi render ở server hoặc chưa bốc). */
export function useStoredClaim(envelopeId: string): StoredClaim | null {
  return useStored<StoredClaim>(claimKey(envelopeId));
}

/* ---------- Phong bao mình đã tạo ---------- */

export interface MyEnvelope {
  id: string;
  adminKey: string;
  senderName: string;
  count: number;
  total: number;
  realMoney: boolean;
  createdAt: string;
}

const MINE = "lixi:mine";

export function addMyEnvelope(env: MyEnvelope) {
  const list = read<MyEnvelope[]>(MINE) ?? [];
  write(MINE, [env, ...list.filter((e) => e.id !== env.id)].slice(0, 50));
}

export function removeMyEnvelope(id: string) {
  const list = read<MyEnvelope[]>(MINE) ?? [];
  write(MINE, list.filter((e) => e.id !== id));
}

export function useMyEnvelopes(): MyEnvelope[] {
  return useStored<MyEnvelope[]>(MINE) ?? [];
}

/* ---------- Tài khoản ngân hàng nhớ sẵn ---------- */

export interface SavedBank {
  bin: string;
  account: string;
  holder: string;
}

const BANK = "lixi:mybank";

/** Lần sau nhận lì xì khỏi phải gõ lại. Chỉ nằm trên máy này. */
export function saveMyBank(bank: SavedBank) {
  write(BANK, bank);
}

export function getMyBank(): SavedBank | null {
  return read<SavedBank>(BANK);
}
