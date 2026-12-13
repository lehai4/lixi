import "server-only";
import { store } from "./store";

/**
 * Tên người gửi và lời nhắn không bao giờ đổi sau khi tạo, nên cache được.
 * Dùng cho tiêu đề trang và ảnh xem trước khi chia sẻ link.
 */
export async function getEnvelopeMeta(id: string) {
  "use cache";
  const env = await store.getPublicEnvelope(id);
  if (!env) return null;
  return { senderName: env.senderName, message: env.message, count: env.count, realMoney: env.realMoney };
}
