import { randomUUID } from "node:crypto";
import { newAdminKey, newEnvelopeId } from "../ids";
import type { Envelope, Packet, PublicEnvelope, Store } from "./types";

/**
 * Lưu trong bộ nhớ, dùng khi chưa cấu hình Supabase.
 * Dữ liệu mất khi tắt server; chỉ dùng để phát triển ở máy.
 */
interface MemoryDb {
  envelopes: Map<string, Envelope>;
  packets: Map<string, Packet[]>;
}

const g = globalThis as unknown as { __lixiDb?: MemoryDb };
const db: MemoryDb = (g.__lixiDb ??= { envelopes: new Map(), packets: new Map() });

function toPublic(env: Envelope, packets: Packet[]): PublicEnvelope {
  return {
    id: env.id,
    senderName: env.senderName,
    message: env.message,
    count: env.count,
    remaining: packets.filter((p) => !p.claimedBy).length,
  };
}

export const memoryStore: Store = {
  async createEnvelope({ senderName, message, mode, values }) {
    const env: Envelope = {
      id: newEnvelopeId(),
      senderName,
      message,
      mode,
      count: values.length,
      adminKey: newAdminKey(),
      createdAt: new Date().toISOString(),
    };
    db.envelopes.set(env.id, env);
    db.packets.set(
      env.id,
      values.map((value) => ({
        id: randomUUID(),
        envelopeId: env.id,
        value,
        claimedBy: null,
        deviceId: null,
        wish: null,
        claimedAt: null,
      })),
    );
    return env;
  },

  async getPublicEnvelope(id) {
    const env = db.envelopes.get(id);
    if (!env) return null;
    return toPublic(env, db.packets.get(id) ?? []);
  },

  // Node chạy đơn luồng và đoạn dưới không có await, nên đã nguyên tử.
  async claim(envelopeId, name, deviceId, wish) {
    const packets = db.packets.get(envelopeId);
    if (!packets) return "not_found";

    const mine = packets.find((p) => p.deviceId === deviceId);
    if (mine) {
      return { value: mine.value, wish: mine.wish!, claimedBy: mine.claimedBy!, alreadyClaimed: true };
    }

    const free = packets.filter((p) => !p.claimedBy);
    if (free.length === 0) return "empty";

    const pick = free[Math.floor(Math.random() * free.length)];
    pick.claimedBy = name;
    pick.deviceId = deviceId;
    pick.wish = wish;
    pick.claimedAt = new Date().toISOString();
    return { value: pick.value, wish, claimedBy: name, alreadyClaimed: false };
  },

  async getResults(envelopeId, adminKey) {
    const env = db.envelopes.get(envelopeId);
    if (!env || env.adminKey !== adminKey) return null;
    return { envelope: env, packets: db.packets.get(envelopeId) ?? [] };
  },
};
