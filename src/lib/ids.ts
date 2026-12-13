import { randomBytes } from "node:crypto";

const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

/** Mã ngắn, dễ đọc cho link chia sẻ, ví dụ "k7m2xq9p". */
export function newEnvelopeId(length = 8): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export function newAdminKey(): string {
  return randomBytes(18).toString("base64url");
}
