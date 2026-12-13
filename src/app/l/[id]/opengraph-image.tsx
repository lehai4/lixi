import { getEnvelopeMeta } from "@/lib/envelope-meta";
import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "Phong bao lì xì";
export const size = OG_SIZE;
export const contentType = "image/png";

/** Ảnh hiện ra khi dán link phong bao vào Zalo, Messenger, Facebook... */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const meta = await getEnvelopeMeta(id);
  if (!meta) return renderOgImage("Lì xì online", "Phong bao này không còn nữa");

  const subtitle = meta.message
    ? `“${meta.message.slice(0, 90)}”`
    : `${meta.count} phong bao đang chờ bạn bốc!`;
  return renderOgImage(`Lì xì từ ${meta.senderName}`, subtitle);
}
