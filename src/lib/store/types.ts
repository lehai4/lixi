export type SplitMode = "fixed" | "random";

export interface Envelope {
  id: string;
  senderName: string;
  message: string;
  mode: SplitMode;
  count: number;
  /** Khoá bí mật để người gửi xem kết quả. Không bao giờ trả về cho người nhận. */
  adminKey: string;
  createdAt: string;
}

export interface Packet {
  id: string;
  envelopeId: string;
  /** Mệnh giá (VND, tiền ảo). */
  value: number;
  claimedBy: string | null;
  deviceId: string | null;
  wish: string | null;
  claimedAt: string | null;
}

export interface PublicEnvelope {
  id: string;
  senderName: string;
  message: string;
  count: number;
  remaining: number;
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
  /** Trả về null nếu sai id hoặc sai adminKey. */
  getResults(
    envelopeId: string,
    adminKey: string,
  ): Promise<{ envelope: Envelope; packets: Packet[] } | null>;
}
