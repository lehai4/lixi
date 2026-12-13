/** Các ngân hàng phổ biến và mã BIN theo chuẩn VietQR (NAPAS). */
export const BANKS = [
  { bin: "970436", name: "Vietcombank" },
  { bin: "970415", name: "VietinBank" },
  { bin: "970418", name: "BIDV" },
  { bin: "970405", name: "Agribank" },
  { bin: "970407", name: "Techcombank" },
  { bin: "970422", name: "MB Bank" },
  { bin: "970416", name: "ACB" },
  { bin: "970432", name: "VPBank" },
  { bin: "970423", name: "TPBank" },
  { bin: "970403", name: "Sacombank" },
  { bin: "970437", name: "HDBank" },
  { bin: "970441", name: "VIB" },
  { bin: "970443", name: "SHB" },
  { bin: "970448", name: "OCB" },
  { bin: "970426", name: "MSB" },
  { bin: "970431", name: "Eximbank" },
  { bin: "970440", name: "SeABank" },
  { bin: "970449", name: "LPBank" },
  { bin: "970428", name: "Nam A Bank" },
  { bin: "546034", name: "Cake by VPBank" },
] as const;

export function bankName(bin: string): string {
  return BANKS.find((b) => b.bin === bin)?.name ?? bin;
}

export function isKnownBin(bin: string): boolean {
  return BANKS.some((b) => b.bin === bin);
}

/** Tên chủ tài khoản theo kiểu ngân hàng: in hoa, bỏ dấu. "Lê Văn Đức" → "LE VAN DUC". */
export function normalizeHolder(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^a-zA-Z ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase()
    .slice(0, 50);
}

/** Ảnh QR chuyển khoản từ dịch vụ miễn phí img.vietqr.io, đã điền sẵn số tiền và nội dung. */
export function vietQrUrl(bin: string, account: string, amount: number, holder: string, note: string): string {
  const q = new URLSearchParams({ amount: String(amount), addInfo: note, accountName: holder });
  return `https://img.vietqr.io/image/${bin}-${encodeURIComponent(account)}-compact2.png?${q}`;
}
