export type SplitMode = "fixed" | "random";

export interface Envelope {
  id: string;
  senderName: string;
  message: string;
  mode: SplitMode;
  count: number;
  /** Người gửi muốn chuyển tiền thật qua VietQR. */
  realMoney: boolean;
  /** Khoá bí mật để người gửi xem kết quả. Không bao giờ trả về cho người nhận. */
  adminKey: string;
  createdAt: string;
}

export interface BankInfo {
  /** Mã BIN ngân hàng theo chuẩn VietQR, ví dụ 970436 (Vietcombank). */
  bin: string;
  account: string;
  /** Tên chủ tài khoản, in hoa không dấu. */
  holder: string;
}

export interface Packet {
  id: string;
  envelopeId: string;
  /** Mệnh giá (VND). */
  value: number;
  claimedBy: string | null;
  deviceId: string | null;
  wish: string | null;
  claimedAt: string | null;
  bank: BankInfo | null;
  /** Người gửi đã đánh dấu là đã chuyển khoản. */
  paid: boolean;
}

export interface PublicEnvelope {
  id: string;
  senderName: string;
  message: string;
  count: number;
  remaining: number;
  realMoney: boolean;
}

export interface ClaimResult {
  value: number;
  wish: string;
  claimedBy: string;
  /** true nếu thiết bị này đã bốc từ trước (trả lại kết quả cũ). */
  alreadyClaimed: boolean;
}

export interface CreateEnvelopeInput {
  senderName: string;
  message: string;
  mode: SplitMode;
  realMoney: boolean;
  values: number[];
}

export type ClaimError = "not_found" | "empty";

export interface Store {
  createEnvelope(input: CreateEnvelopeInput): Promise<Envelope>;
  getPublicEnvelope(id: string): Promise<PublicEnvelope | null>;
  /** Bốc một bao còn trống. Phải an toàn khi nhiều người bốc cùng lúc. */
  claim(
    envelopeId: string,
    name: string,
    deviceId: string,
    wish: string,
  ): Promise<ClaimResult | ClaimError>;
  /** Người nhận gắn tài khoản vào bao mình đã bốc. false nếu thiết bị này chưa bốc. */
  setBank(envelopeId: string, deviceId: string, bank: BankInfo): Promise<boolean>;
  /** Người gửi đánh dấu đã chuyển. false nếu sai khoá hoặc sai bao. */
  setPaid(envelopeId: string, adminKey: string, packetId: string, paid: boolean): Promise<boolean>;
  /** Trả về null nếu sai id hoặc sai adminKey. */
  getResults(
    envelopeId: string,
    adminKey: string,
  ): Promise<{ envelope: Envelope; packets: Packet[] } | null>;
}
