import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { newAdminKey, newEnvelopeId } from "../ids";
import type { Envelope, Packet, Store } from "./types";

/**
 * Lưu trên Supabase. Chỉ chạy phía server với service role key,
 * nên trình duyệt không bao giờ chạm trực tiếp vào DB.
 * Schema và hàm claim_packet nằm ở supabase/schema.sql.
 */
let client: SupabaseClient | null = null;
function sb(): SupabaseClient {
  client ??= createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
  return client;
}

interface EnvelopeRow {
  id: string;
  sender_name: string;
  message: string;
  mode: Envelope["mode"];
  count: number;
  real_money: boolean;
  admin_key: string;
  created_at: string;
}

interface PacketRow {
  id: string;
  envelope_id: string;
  value: number;
  claimed_by: string | null;
  device_id: string | null;
  wish: string | null;
  claimed_at: string | null;
  bank_bin: string | null;
  bank_account: string | null;
  bank_holder: string | null;
  paid: boolean;
}

const toEnvelope = (r: EnvelopeRow): Envelope => ({
  id: r.id,
  senderName: r.sender_name,
  message: r.message,
  mode: r.mode,
  count: r.count,
  realMoney: r.real_money,
  adminKey: r.admin_key,
  createdAt: r.created_at,
});

const toPacket = (r: PacketRow): Packet => ({
  id: r.id,
  envelopeId: r.envelope_id,
  value: r.value,
  claimedBy: r.claimed_by,
  deviceId: r.device_id,
  wish: r.wish,
  claimedAt: r.claimed_at,
  bank:
    r.bank_bin && r.bank_account
      ? { bin: r.bank_bin, account: r.bank_account, holder: r.bank_holder ?? "" }
      : null,
  paid: r.paid,
});

async function checkAdmin(envelopeId: string, adminKey: string): Promise<EnvelopeRow | null> {
  const { data, error } = await sb()
    .from("envelopes")
    .select("*")
    .eq("id", envelopeId)
    .eq("admin_key", adminKey)
    .maybeSingle();
  if (error) throw error;
  return data as EnvelopeRow | null;
}

export const supabaseStore: Store = {
  async createEnvelope({ senderName, message, mode, realMoney, values }) {
    const row = {
      id: newEnvelopeId(),
      sender_name: senderName,
      message,
      mode,
      count: values.length,
      real_money: realMoney,
      admin_key: newAdminKey(),
    };
    const { data, error } = await sb().from("envelopes").insert(row).select().single();
    if (error) throw error;

    const { error: pErr } = await sb()
      .from("packets")
      .insert(values.map((value) => ({ envelope_id: row.id, value })));
    if (pErr) throw pErr;

    return toEnvelope(data as EnvelopeRow);
  },

  async getPublicEnvelope(id) {
    const { data, error } = await sb()
      .from("envelopes")
      .select("id, sender_name, message, count, real_money")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;

    const { count, error: cErr } = await sb()
      .from("packets")
      .select("id", { count: "exact", head: true })
      .eq("envelope_id", id)
      .is("claimed_by", null);
    if (cErr) throw cErr;

    return {
      id: data.id,
      senderName: data.sender_name,
      message: data.message,
      count: data.count,
      remaining: count ?? 0,
      realMoney: data.real_money,
    };
  },

  async getEnvelope(id) {
    const { data, error } = await sb().from("envelopes").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? toEnvelope(data as EnvelopeRow) : null;
  },

  async claim(envelopeId, name, deviceId, wish) {
    const { data, error } = await sb().rpc("claim_packet", {
      p_envelope_id: envelopeId,
      p_name: name,
      p_device_id: deviceId,
      p_wish: wish,
    });
    if (error) throw error;

    const r = data as { status: string; value?: number; wish?: string; claimed_by?: string };
    if (r.status === "not_found" || r.status === "empty") return r.status;
    return {
      value: r.value!,
      wish: r.wish!,
      claimedBy: r.claimed_by!,
      alreadyClaimed: r.status === "already",
    };
  },

  async setBank(envelopeId, deviceId, bank) {
    const { data, error } = await sb()
      .from("packets")
      .update({ bank_bin: bank.bin, bank_account: bank.account, bank_holder: bank.holder })
      .eq("envelope_id", envelopeId)
      .eq("device_id", deviceId)
      .select("id");
    if (error) throw error;
    return (data ?? []).length > 0;
  },

  async setPaid(envelopeId, adminKey, packetId, paid) {
    if (!(await checkAdmin(envelopeId, adminKey))) return false;
    const { data, error } = await sb()
      .from("packets")
      .update({ paid })
      .eq("envelope_id", envelopeId)
      .eq("id", packetId)
      .select("id");
    if (error) throw error;
    return (data ?? []).length > 0;
  },

  async getBoard(envelopeId, deviceId) {
    const { data, error } = await sb()
      .from("packets")
      .select("claimed_by, value, device_id")
      .eq("envelope_id", envelopeId);
    if (error) throw error;
    const rows = (data ?? []) as Pick<PacketRow, "claimed_by" | "value" | "device_id">[];
    if (!rows.some((r) => r.device_id === deviceId)) return null;
    return {
      count: rows.length,
      entries: rows
        .filter((r) => r.claimed_by)
        .map((r) => ({ name: r.claimed_by!, value: r.value, me: r.device_id === deviceId }))
        .sort((a, b) => b.value - a.value),
    };
  },

  async addPushSubscription(envelopeId, adminKey, sub) {
    if (!(await checkAdmin(envelopeId, adminKey))) return false;
    const { error } = await sb()
      .from("push_subscriptions")
      .upsert(
        { envelope_id: envelopeId, endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
        { onConflict: "envelope_id,endpoint" },
      );
    if (error) throw error;
    return true;
  },

  async removePushSubscription(envelopeId, endpoint) {
    const { error } = await sb()
      .from("push_subscriptions")
      .delete()
      .eq("envelope_id", envelopeId)
      .eq("endpoint", endpoint);
    if (error) throw error;
  },

  async getPushSubscriptions(envelopeId) {
    const { data, error } = await sb()
      .from("push_subscriptions")
      .select("endpoint, p256dh, auth")
      .eq("envelope_id", envelopeId);
    if (error) throw error;
    return (data ?? []) as { endpoint: string; p256dh: string; auth: string }[];
  },

  async getResults(envelopeId, adminKey) {
    const env = await checkAdmin(envelopeId, adminKey);
    if (!env) return null;

    const { data: packets, error } = await sb()
      .from("packets")
      .select("*")
      .eq("envelope_id", envelopeId)
      .order("claimed_at", { ascending: true, nullsFirst: false });
    if (error) throw error;

    return { envelope: toEnvelope(env), packets: (packets as PacketRow[]).map(toPacket) };
  },
};
