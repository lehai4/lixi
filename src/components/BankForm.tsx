"use client";

import { useState } from "react";
import { BANKS, bankName, normalizeHolder } from "@/lib/banks";
import { getDeviceId, getMyBank, saveClaim, saveMyBank, type StoredClaim } from "@/lib/client-storage";
import { readJson } from "@/lib/read-json";

/**
 * Sau khi bốc phong bao tiền thật: người nhận nhập tài khoản để người gửi quét QR chuyển khoản.
 * Thông tin chỉ người gửi (có link kết quả) thấy được.
 */
export function BankForm({
  envelopeId,
  senderName,
  claim,
}: {
  envelopeId: string;
  senderName: string;
  claim: StoredClaim;
}) {
  // Chỉ được mount ở trình duyệt (sau khi đã bốc), nên đọc localStorage ở đây là an toàn.
  const [saved] = useState(getMyBank);
  const [bin, setBin] = useState(saved?.bin ?? "");
  const [account, setAccount] = useState(saved?.account ?? "");
  const [holder, setHolder] = useState(saved?.holder ?? "");
  const [editing, setEditing] = useState(!claim.bankSent);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/envelopes/${envelopeId}/bank`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ deviceId: getDeviceId(), bin, account, holder }),
      });
      const data = await readJson<{ holder: string }>(res);
      if (!res.ok) throw new Error(data.error ?? "Có lỗi xảy ra");
      saveMyBank({ bin, account, holder: data.holder });
      saveClaim(envelopeId, { ...claim, bankSent: true });
      setHolder(data.holder);
      setEditing(false);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (!editing) {
    return (
      <div className="w-full space-y-2 rounded-3xl bg-white/10 p-5 text-sm">
        <p className="font-semibold">✅ Đã gửi tài khoản cho {senderName}</p>
        <p className="opacity-90">
          {bankName(bin)} · {account} · {holder}
        </p>
        <p className="opacity-80">Chờ {senderName} quét QR chuyển khoản nhé!</p>
        <button onClick={() => setEditing(true)} className="underline">
          Sửa thông tin
        </button>
      </div>
    );
  }

  const input =
    "w-full rounded-xl border-2 border-tet-red/20 bg-white px-3 py-2 text-base outline-none focus:border-tet-red";

  return (
    <form onSubmit={submit} className="w-full space-y-3 rounded-3xl bg-tet-cream p-5 text-left text-tet-red-dark shadow-xl">
      <div>
        <p className="font-extrabold">💸 Nhận tiền thật</p>
        <p className="text-sm">Nhập tài khoản để {senderName} quét mã QR chuyển đúng số tiền cho bạn.</p>
      </div>

      <select required value={bin} onChange={(e) => setBin(e.target.value)} className={input}>
        <option value="">Chọn ngân hàng</option>
        {BANKS.map((b) => (
          <option key={b.bin} value={b.bin}>
            {b.name}
          </option>
        ))}
      </select>
      <input
        required
        inputMode="numeric"
        value={account}
        onChange={(e) => setAccount(e.target.value)}
        placeholder="Số tài khoản"
        className={input}
      />
      <input
        required
        value={holder}
        onChange={(e) => setHolder(e.target.value)}
        onBlur={() => setHolder(normalizeHolder(holder))}
        placeholder="Tên chủ tài khoản (VD: NGUYEN VAN A)"
        className={`${input} uppercase`}
      />

      {error && <p className="text-sm font-semibold">{error}</p>}
      <button
        disabled={loading}
        className="w-full rounded-xl bg-tet-red py-3 font-extrabold text-tet-gold disabled:opacity-60"
      >
        {loading ? "Đang gửi..." : "Gửi cho " + senderName}
      </button>
      <p className="text-xs opacity-70">
        Chỉ người gửi (có link kết quả) thấy thông tin này. Tài khoản được nhớ trên máy để lần sau khỏi gõ lại.
      </p>
    </form>
  );
}
