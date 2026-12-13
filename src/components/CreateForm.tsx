"use client";

import { useState } from "react";
import { addMyEnvelope } from "@/lib/client-storage";
import { readJson } from "@/lib/read-json";
import { resultsUrl, shareUrl } from "@/lib/site-url";
import { formatVnd } from "@/lib/format";

type Mode = "fixed" | "random";

interface Created {
  shareUrl: string;
  adminUrl: string;
  /** Đường dẫn tương đối để mở trong chính app (giữ nguyên danh sách phong bao trên máy). */
  adminPath: string;
}

export function CreateForm() {
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("Chúc mừng năm mới!");
  const [mode, setMode] = useState<Mode>("random");
  const [count, setCount] = useState(5);
  const [amount, setAmount] = useState(100_000);
  const [realMoney, setRealMoney] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Created | null>(null);

  const total = mode === "fixed" ? amount * count : amount;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/envelopes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ senderName, message, mode, count, amount, realMoney }),
      });
      const data = await readJson<{ id: string; adminKey: string }>(res);
      if (!res.ok) throw new Error(data.error ?? "Có lỗi xảy ra");
      addMyEnvelope({
        id: data.id,
        adminKey: data.adminKey,
        senderName: senderName.trim(),
        count,
        total,
        realMoney,
        createdAt: new Date().toISOString(),
      });
      setCreated({
        shareUrl: shareUrl(data.id),
        adminUrl: resultsUrl(data.id, data.adminKey),
        adminPath: `/l/${data.id}/ket-qua?key=${encodeURIComponent(data.adminKey)}`,
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (created) {
    return (
      <div className="w-full space-y-5 rounded-3xl bg-tet-cream p-6 text-tet-red-dark shadow-xl">
        <h2 className="text-xl font-extrabold">Phong bao đã sẵn sàng 🎉</h2>
        <LinkBox label="Link gửi cho mọi người" url={created.shareUrl} />
        <LinkBox
          label="Link xem ai bốc được gì (giữ riêng, đừng gửi đi)"
          url={created.adminUrl}
        />
        <div className="flex gap-3">
          <a href={created.adminPath} className="flex-1 rounded-xl bg-tet-red py-3 text-center font-semibold text-white">
            Xem kết quả
          </a>
          <button
            onClick={() => setCreated(null)}
            className="flex-1 rounded-xl border-2 border-tet-red py-3 font-semibold"
          >
            Tạo phong bao khác
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="w-full space-y-4 rounded-3xl bg-tet-cream p-6 text-tet-red-dark shadow-xl">
      <Field label="Tên người gửi">
        <input
          required
          maxLength={40}
          value={senderName}
          onChange={(e) => setSenderName(e.target.value)}
          placeholder="Ví dụ: Cô Ba"
          className={inputCls}
        />
      </Field>

      <Field label="Lời nhắn">
        <textarea
          maxLength={200}
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={inputCls}
        />
      </Field>

      <div className="grid grid-cols-2 gap-2 rounded-xl bg-tet-red/10 p-1">
        {(["random", "fixed"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg py-2 text-sm font-semibold ${mode === m ? "bg-tet-red text-white" : ""}`}
          >
            {m === "random" ? "🎲 Ngẫu nhiên" : "⚖️ Chia đều"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Số bao">
          <input
            type="number"
            min={1}
            max={100}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className={inputCls}
          />
        </Field>
        <Field label={mode === "random" ? "Tổng tiền (đ)" : "Mỗi bao (đ)"}>
          <input
            type="number"
            min={1000}
            step={1000}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className={inputCls}
          />
        </Field>
      </div>

      <p className="text-sm">
        Tổng cộng: <b>{formatVnd(total || 0)}</b> cho {count || 0} bao
        {mode === "random" && " (mỗi bao một số tiền khác nhau)"}.
        <br />
        <span className="opacity-70">
          {realMoney
            ? "Người nhận gửi số tài khoản, bạn quét mã QR ở trang kết quả để chuyển."
            : "Đây là tiền ảo để vui thôi nhé."}
        </span>
      </p>

      <label className="flex items-start gap-3 rounded-xl bg-tet-red/5 p-3 text-sm">
        <input
          type="checkbox"
          checked={realMoney}
          onChange={(e) => setRealMoney(e.target.checked)}
          className="mt-0.5 h-5 w-5 accent-tet-red"
        />
        <span>
          <b>💸 Lì xì tiền thật qua VietQR</b>
          <br />
          Người bốc được nhập số tài khoản, bạn quét QR bằng app ngân hàng để chuyển đúng số tiền.
        </span>
      </label>

      {error && <p className="rounded-lg bg-tet-red/10 p-3 text-sm font-semibold">{error}</p>}

      <button
        disabled={loading}
        className="w-full rounded-xl bg-tet-red py-3 text-lg font-extrabold text-tet-gold shadow-lg disabled:opacity-60"
      >
        {loading ? "Đang gói bao..." : "🧧 Tạo phong bao"}
      </button>
    </form>
  );
}

const inputCls =
  "w-full rounded-xl border-2 border-tet-red/20 bg-white px-3 py-2 text-base outline-none focus:border-tet-red";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold">{label}</span>
      {children}
    </label>
  );
}

function LinkBox({ label, url }: { label: string; url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-1">
      <p className="text-sm font-semibold">{label}</p>
      <div className="flex gap-2">
        <input readOnly value={url} className={`${inputCls} text-sm`} onFocus={(e) => e.target.select()} />
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="shrink-0 rounded-xl bg-tet-red px-4 text-sm font-semibold text-white"
        >
          {copied ? "Đã chép" : "Chép"}
        </button>
      </div>
    </div>
  );
}
