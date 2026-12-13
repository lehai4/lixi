import "server-only";
import * as webpush from "web-push";
import { formatVnd } from "./format";
import { store, type PushSubscriptionRecord } from "./store";

const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const subject = process.env.VAPID_SUBJECT;

/** Có đủ khoá VAPID thì mới bật thông báo đẩy; thiếu thì mọi hàm ở đây im lặng bỏ qua. */
export const pushEnabled = Boolean(publicKey && privateKey && subject);

if (pushEnabled) webpush.setVapidDetails(subject!, publicKey!, privateKey!);

export interface PushPayload {
  title: string;
  body: string;
  /** Trang mở ra khi bấm vào thông báo. */
  url: string;
  tag?: string;
}

/** Báo cho người gửi (mọi máy đã đăng ký) rằng có người vừa bốc bao. */
export async function notifyClaim(envelopeId: string, name: string, value: number) {
  if (!pushEnabled) return;
  const subs = await store.getPushSubscriptions(envelopeId);
  if (subs.length === 0) return;
  const env = await store.getEnvelope(envelopeId);
  if (!env) return;
  // Payload được mã hoá đầu-cuối tới đúng máy người gửi, nên gửi kèm link quản lý được.
  const url = `/l/${envelopeId}/ket-qua?key=${encodeURIComponent(env.adminKey)}`;
  await sendToEnvelope(envelopeId, subs, {
    title: "🧧 Có người vừa bốc lì xì!",
    body: `${name} bốc được ${formatVnd(value)}`,
    url,
    tag: `lixi-${envelopeId}`,
  });
}

async function sendToEnvelope(envelopeId: string, subs: PushSubscriptionRecord[], payload: PushPayload) {
  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify(payload),
          { TTL: 60 * 60 * 24 },
        );
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        // 404/410: máy đó đã huỷ đăng ký hoặc gỡ app, xoá cho gọn.
        if (status === 404 || status === 410) await store.removePushSubscription(envelopeId, s.endpoint);
        else console.error("[push] gửi thất bại:", status ?? (err as { code?: string }).code ?? ((err as Error).message || err));
      }
    }),
  );
}
