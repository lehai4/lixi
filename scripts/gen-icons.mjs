// Vẽ icon app (phong bao đỏ, con dấu "Lộc" vàng) và lưu thành PNG tĩnh.
// Chạy lại khi muốn đổi icon:  node scripts/gen-icons.mjs
import { writeFile } from "node:fs/promises";
import { createElement as h } from "react";
import { ImageResponse } from "next/og.js";

const RED = "#c8102e";
const RED_DARK = "#8b0a1f";
const GOLD = "#f6c453";

async function loadFont() {
  const css = await fetch(
    "https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@800&text=L%E1%BB%99c",
  ).then((r) => r.text());
  const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
  if (!src) throw new Error("Không tải được font");
  return fetch(src).then((r) => r.arrayBuffer());
}

/**
 * @param size kích thước ảnh vuông
 * @param safe tỉ lệ vùng an toàn: icon "maskable" bị Android cắt tròn/bo góc,
 *             nên phải thu nhỏ hình vào giữa (khoảng 80%).
 * @param rounded bo góc nền (iOS tự bo nên để vuông)
 */
function icon(size, { safe = 1, rounded = true } = {}) {
  const env = size * 0.62 * safe; // chiều rộng phong bao
  return h(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: `linear-gradient(135deg, #e0303f, ${RED_DARK})`,
        borderRadius: rounded ? size * 0.22 : 0,
      },
    },
    h(
      "div",
      {
        style: {
          width: env,
          height: env * 1.3,
          borderRadius: env * 0.12,
          border: `${Math.max(2, env * 0.05)}px solid ${GOLD}`,
          background: `linear-gradient(180deg, ${RED}, ${RED_DARK})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 ${env * 0.06}px ${env * 0.12}px rgba(0,0,0,0.35)`,
        },
      },
      h(
        "div",
        {
          style: {
            width: env * 0.62,
            height: env * 0.62,
            borderRadius: 9999,
            background: GOLD,
            color: RED_DARK,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: env * 0.24,
            fontWeight: 800,
            fontFamily: "BeVietnam",
          },
        },
        "Lộc",
      ),
    ),
  );
}

const font = await loadFont();
const fonts = [{ name: "BeVietnam", data: font, weight: 800, style: "normal" }];

const targets = [
  // Manifest (Android, Chrome, Edge)
  ["public/icon-192.png", 192, {}],
  ["public/icon-512.png", 512, {}],
  ["public/icon-maskable-512.png", 512, { safe: 0.8, rounded: false }],
  // Next.js tự gắn thẻ <link> cho các file này trong thư mục app/
  ["src/app/apple-icon.png", 180, { rounded: false }],
  ["src/app/icon.png", 64, {}],
];

for (const [path, size, opts] of targets) {
  const res = new ImageResponse(icon(size, opts), { width: size, height: size, fonts });
  await writeFile(path, Buffer.from(await res.arrayBuffer()));
  console.log("✓", path);
}
