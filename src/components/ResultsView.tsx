"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { bankName, vietQrUrl } from "@/lib/banks";
import { formatVnd } from "@/lib/format";
import { readJson } from "@/lib/read-json";
import { shareUrl } from "@/lib/site-url";
import { PushToggle } from "./PushToggle";
import type { BankInfo } from "@/lib/store/types";

interface ClaimedRow {
  id: string;
  name: string;
  value: number;
  wish: string;
  claimedAt: string;
  bank: BankInfo | null;
  paid: boolean;
}

interface Results {
  senderName: string;
  message: string;
  mode: "fixed" | "random";
  count: number;
  realMoney: boolean;
  total: number;
  claimedTotal: number;
  claimed: ClaimedRow[];
}

const POLL_MS = 3000;

/** Bảng kết quả cho người gửi, tự làm mới mỗi 3 giây. */
export function ResultsView({ id, adminKey }: { id: string; adminKey: string }) {
  const [data, setData] = useState<Results | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/envelopes/${id}/results?key=${encodeURIComponent(adminKey)}`, {
        cache: "no-store",
      });
      const json = await readJson<Results>(res);
      if (!res.ok) setError(json.error ?? "Có lỗi xảy ra");
      else {
        setData(json);
        setError(null);
      }
    } catch {
      setError("Mất kết nối, đang thử lại...");
    }
  }, [id, adminKey]);

  useEffect(() => {
    let cancelled = false;
    const tick = () => {
      if (!cancelled) void load();
    };
    tick();
    const t = setInterval(tick, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [load]);

  async function setPaid(packetId: string, paid: boolean) {
    // Cập nhật ngay trên màn hình, rồi mới gửi lên server.
    setData((d) => d && { ...d, claimed: d.claimed.map((c) => (c.id === packetId ? { ...c, paid } : c)) });
    const res = await fetch(`/api/envelopes/${id}/paid`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ key: adminKey, packetId, paid }),
    });
    if (!res.ok) setError((await readJson(res)).error ?? "Không lưu được");
    void load();
  }

  if (error && !data) {
    return (
      <main className="flex w-full max-w-md flex-col gap-4">
        <BackLink />
        <p className="text-center text-lg font-semibold">{error}</p>
      </main>
    );
  }
  if (!data) return <p>Đang tải...</p>;

  const link = shareUrl(id);
  const paidCount = data.claimed.filter((c) => c.paid).length;

  return (
    <main className="flex w-full max-w-md flex-col gap-5">
      <BackLink />
      <header className="text-center">
        <h1 className="text-3xl font-extrabold text-tet-gold">Kết quả bốc lì xì</h1>
        <p className="mt-1 opacity-90">
          Phong bao của {data.senderName} · {data.mode === "random" ? "ngẫu nhiên" : "chia đều"}
          {data.realMoney && " · 💸 tiền thật"}
        </p>
      </header>

      <PushToggle envelopeId={id} adminKey={adminKey} />

      <div className={`grid gap-3 text-center ${data.realMoney ? "grid-cols-3" : "grid-cols-2"}`}>
        <Stat label="Đã bốc" value={`${data.claimed.length}/${data.count} bao`} />
        <Stat label="Đã phát" value={`${formatVnd(data.claimedTotal)} / ${formatVnd(data.total)}`} />
        {data.realMoney && <Stat label="Đã chuyển" value={`${paidCount}/${data.claimed.length}`} />}
      </div>

      <div className="rounded-3xl bg-tet-cream p-5 text-tet-red-dark shadow-xl">
        {data.claimed.length === 0 ? (
          <p className="text-center">
            Chưa ai bốc. Gửi link{" "}
            <a href={`/l/${id}`} className="font-semibold underline">
              {link}
            </a>{" "}
            cho mọi người nhé!
          </p>
        ) : (
          <ol className="divide-y divide-tet-red/10">
            {data.claimed.map((c) => (
              <Row key={c.id} row={c} realMoney={data.realMoney} onPaid={(p) => setPaid(c.id, p)} />
            ))}
          </ol>
        )}
      </div>
      {error && <p className="text-center text-sm opacity-80">{error}</p>}
      <p className="text-center text-xs opacity-70">Tự cập nhật mỗi {POLL_MS / 1000} giây.</p>
    </main>
  );
}

function Row({ row, realMoney, onPaid }: { row: ClaimedRow; realMoney: boolean; onPaid: (paid: boolean) => void }) {
  const [showQr, setShowQr] = useState(false);

  return (
    <li className="space-y-2 py-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-semibold">
            {row.name} {row.paid && <span className="text-xs text-green-700">✅ đã chuyển</span>}
          </p>
          <p className="text-xs opacity-70">{new Date(row.claimedAt).toLocaleTimeString("vi-VN")}</p>
        </div>
        <p className="text-lg font-extrabold text-tet-red">{formatVnd(row.value)}</p>
      </div>

      {realMoney &&
        (row.bank ? (
          <div className="space-y-2 rounded-xl bg-tet-red/5 p-3 text-sm">
            <p>
              {bankName(row.bank.bin)} · <b>{row.bank.account}</b> · {row.bank.holder}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowQr((v) => !v)}
                className="flex-1 rounded-lg bg-tet-red py-2 font-semibold text-white"
              >
                {showQr ? "Ẩn QR" : "Hiện QR chuyển khoản"}
              </button>
              <label className="flex items-center gap-2 rounded-lg border-2 border-tet-red/30 px-3 font-semibold">
                <input
                  type="checkbox"
                  checked={row.paid}
                  onChange={(e) => onPaid(e.target.checked)}
                  className="h-4 w-4 accent-tet-red"
                />
                Đã chuyển
              </label>
            </div>
            {showQr && (
              // Ảnh QR từ img.vietqr.io; không cần tối ưu qua next/image.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vietQrUrl(row.bank.bin, row.bank.account, row.value, row.bank.holder, `Li xi Tet cho ${row.name}`)}
                alt={`Mã QR chuyển ${formatVnd(row.value)} cho ${row.name}`}
                className="mx-auto w-64 rounded-xl bg-white"
              />
            )}
          </div>
        ) : (
          <p className="text-xs opacity-70">Chưa gửi số tài khoản.</p>
        ))}
    </li>
  );
}

/** Về trang chủ. Cần thiết khi mở dạng app đã cài, vì không có nút Back của trình duyệt. */
function BackLink() {
  return (
    <Link
      href="/"
      className="self-start rounded-full bg-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/25"
    >
      ← Trang chủ
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-3">
      <p className="text-xs uppercase tracking-wide opacity-80">{label}</p>
      <p className="font-extrabold text-tet-gold">{value}</p>
    </div>
  );
}
