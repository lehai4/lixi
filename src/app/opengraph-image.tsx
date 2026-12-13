import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "Lì xì online";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return renderOgImage("Lì xì online", "Gói phong bao, gửi link, lắc điện thoại để bốc lộc đầu năm.");
}
