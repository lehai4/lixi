/** Bước làm tròn: mọi bao đều là bội số của 1.000đ. */
export const UNIT = 1000;

/** Mỗi bao bằng nhau: `amount` mỗi bao. */
export function splitFixed(amount: number, count: number): number[] {
  return Array.from({ length: count }, () => amount);
}

/**
 * Chia ngẫu nhiên `total` thành `count` bao, mỗi bao ít nhất 1.000đ
 * và là bội số của 1.000đ. Tổng luôn đúng bằng `total` (đã làm tròn xuống theo UNIT).
 */
export function splitRandom(total: number, count: number, rand = Math.random): number[] {
  const units = Math.floor(total / UNIT);
  if (units < count) throw new Error("Tổng tiền quá ít so với số bao");

  // Mỗi bao 1 đơn vị trước, phần còn lại chia theo trọng số ngẫu nhiên.
  const extra = units - count;
  const weights = Array.from({ length: count }, () => rand() + 0.05);
  const sum = weights.reduce((a, b) => a + b, 0);
  const parts = weights.map((w) => Math.floor((w / sum) * extra));

  // Phần lẻ do làm tròn xuống: phát từng đơn vị cho bao ngẫu nhiên.
  let left = extra - parts.reduce((a, b) => a + b, 0);
  while (left-- > 0) parts[Math.floor(rand() * count)]++;

  return parts.map((p) => (p + 1) * UNIT);
}
