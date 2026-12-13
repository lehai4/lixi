import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Tải font Be Vietnam Pro từ Google Fonts, chỉ gồm các ký tự cần vẽ.
 * Font mặc định của ImageResponse thiếu dấu tiếng Việt nên phải tự nạp.
 * Lỗi mạng thì trả về null và ảnh vẫn được vẽ bằng font mặc định.
 */
async function loadFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const url = `https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@800&text=${encodeURIComponent(text)}`;
    const css = await fetch(url).then((r) => r.text());
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!src) return null;
    return await fetch(src).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

/** Ảnh 1200×630 nền đỏ, phong bao vàng bên trái, chữ bên phải. */
export async function renderOgImage(title: string, subtitle: string) {
  const font = await loadFont(`${title}${subtitle}Lộc`);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          padding: "0 90px",
          background: "linear-gradient(135deg, #e0303f 0%, #b50d26 55%, #8b0a1f 100%)",
          color: "#fff7e6",
          fontFamily: font ? "BeVietnam" : undefined,
        }}
      >
        {/* Phong bao */}
        <div
          style={{
            width: 260,
            height: 380,
            borderRadius: 28,
            border: "8px solid #f6c453",
            background: "linear-gradient(180deg, #c8102e, #8b0a1f)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            boxShadow: "0 30px 60px rgba(0,0,0,0.35)",
          }}
        >
          <div
            style={{
              width: 140,
              height: 140,
              borderRadius: 999,
              background: "#f6c453",
              color: "#8b0a1f",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 52,
              fontWeight: 800,
            }}
          >
            Lộc
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24, flex: 1 }}>
          <div style={{ fontSize: 72, fontWeight: 800, color: "#f6c453", lineHeight: 1.1 }}>{title}</div>
          <div style={{ fontSize: 38, lineHeight: 1.3 }}>{subtitle}</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: font ? [{ name: "BeVietnam", data: font, weight: 800, style: "normal" }] : undefined,
    },
  );
}
