/**
 * Tên miền chính để ghép link chia sẻ (ví dụ https://lixi-rose.vercel.app).
 *
 * Không dùng thẳng window.location.origin, vì có thể đang mở app qua link deployment
 * riêng của Vercel (lixi-abc123-xxx.vercel.app, thường bị khoá đăng nhập) hoặc tên miền cũ.
 * NEXT_PUBLIC_SITE_URL được điền lúc build trong next.config.ts; ở máy thì để trống
 * và rơi về địa chỉ đang mở.
 */
export function siteOrigin(): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "");
  if (configured) return configured;
  return typeof window !== "undefined" ? window.location.origin : "";
}

export function shareUrl(envelopeId: string): string {
  return `${siteOrigin()}/l/${envelopeId}`;
}

export function resultsUrl(envelopeId: string, adminKey: string): string {
  return `${siteOrigin()}/l/${envelopeId}/ket-qua?key=${encodeURIComponent(adminKey)}`;
}
