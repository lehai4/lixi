import { randomUUID } from "node:crypto";
import { newAdminKey, newEnvelopeId } from "../ids";
import type { Envelope, Packet, PublicEnvelope, PushSubscriptionRecord, Store } from "./types";

/**
 * Lưu trong bộ nhớ, dùng khi chưa cấu hình Supabase.
 * Dữ liệu mất khi tắt server; chỉ dùng để phát triển ở máy.
 */
interface MemoryDb {
  envelopes: Map<string, Envelope>;
  packets: Map<string, Packet[]>;
  /** envelopeId → (endpoint → subscription) */
  push: Map<string, Map<string, PushSubscriptionRecord>>;
}

const g = globalThis as unknown as { __lixiDb?: MemoryDb };
const db: MemoryDb = (g.__lixiDb ??= { envelopes: new Map(), packets: new Map(), push: new Map() });

function toPublic(env: Envelope, packets: Packet[]): PublicEnvelope {
  return {
    id: env.id,
    senderName: env.senderName,
    message: env.message,
    count: env.count,
    remaining: packets.filter((p) => !p.claimedBy).length,
    realMoney: env.realMoney,
  };
}

export const memoryStore: Store = {
  async createEnvelope({ senderName, message, mode, realMoney, values }) {
    const env: Envelope = {
      id: newEnvelopeId(),
      senderName,
      message,
      mode,
      count: values.length,
      realMoney,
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
        bank: null,
        paid: false,
      })),
    );
    return env;
  },

  async getPublicEnvelope(id) {
    const env = db.envelopes.get(id);
    if (!env) return null;
    return toPublic(env, db.packets.get(id) ?? []);
  },

  async getEnvelope(id) {
    return db.envelopes.get(id) ?? null;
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

  async setBank(envelopeId, deviceId, bank) {
    const mine = db.packets.get(envelopeId)?.find((p) => p.deviceId === deviceId);
    if (!mine) return false;
    mine.bank = bank;
    return true;
  },

  async setPaid(envelopeId, adminKey, packetId, paid) {
    const env = db.envelopes.get(envelopeId);
    if (!env || env.adminKey !== adminKey) return false;
    const packet = db.packets.get(envelopeId)?.find((p) => p.id === packetId);
    if (!packet) return false;
    packet.paid = paid;
    return true;
  },

  async getBoard(envelopeId, deviceId) {
    const packets = db.packets.get(envelopeId);
    if (!packets || !packets.some((p) => p.deviceId === deviceId)) return null;
    return {
      count: packets.length,
      entries: packets
        .filter((p) => p.claimedBy)
        .map((p) => ({ name: p.claimedBy!, value: p.value, me: p.deviceId === deviceId }))
        .sort((a, b) => b.value - a.value),
    };
  },

  async addPushSubscription(envelopeId, adminKey, sub) {
    const env = db.envelopes.get(envelopeId);
    if (!env || env.adminKey !== adminKey) return false;
    db.push ??= new Map();
    if (!db.push.has(envelopeId)) db.push.set(envelopeId, new Map());
    db.push.get(envelopeId)!.set(sub.endpoint, sub);
    return true;
  },

  async removePushSubscription(envelopeId, endpoint) {
    db.push?.get(envelopeId)?.delete(endpoint);
  },

  async getPushSubscriptions(envelopeId) {
    return [...(db.push?.get(envelopeId)?.values() ?? [])];
  },

  async getResults(envelopeId, adminKey) {
    const env = db.envelopes.get(envelopeId);
    if (!env || env.adminKey !== adminKey) return null;
    return { envelope: env, packets: db.packets.get(envelopeId) ?? [] };
  },
};
