"use client";

import { useEffect, useState } from "react";
import { readJson } from "@/lib/read-json";
import { formatVnd } from "@/lib/format";

interface Results {
  senderName: string;
  message: string;
  mode: "fixed" | "random";
  count: number;
  total: number;
  claimedTotal: number;
  claimed: { name: string; value: number; wish: string; claimedAt: string }[];
}

const POLL_MS = 3000;

/** Bảng kết quả cho người gửi, tự làm mới mỗi 3 giây. */
export function ResultsView({ id, adminKey }: { id: string; adminKey: string }) {
  const [data, setData] = useState<Results | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(`/api/envelopes/${id}/results?key=${encodeURIComponent(adminKey)}`, {
          cache: "no-store",
        });
        const json = await readJson<Results>(res);
        if (cancelled) return;
        if (!res.ok) setError(json.error ?? "Có lỗi xảy ra");
        else {
          setData(json);
          setError(null);
        }
      } catch {
        if (!cancelled) setError("Mất kết nối, đang thử lại...");
      }
    }
    load();
    const t = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [id, adminKey]);

  if (error && !data) return <p className="text-lg font-semibold">{error}</p>;
  if (!data) return <p>Đang tải...</p>;

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/l/${id}` : `/l/${id}`;

  return (
    <main className="flex w-full max-w-md flex-col gap-5">
      <header className="text-center">
        <h1 className="text-3xl font-extrabold text-tet-gold">Kết quả bốc lì xì</h1>
        <p className="mt-1 opacity-90">
          Phong bao của {data.senderName} · {data.mode === "random" ? "ngẫu nhiên" : "chia đều"}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 text-center">
        <Stat label="Đã bốc" value={`${data.claimed.length}/${data.count} bao`} />
        <Stat label="Đã phát" value={`${formatVnd(data.claimedTotal)} / ${formatVnd(data.total)}`} />
      </div>

      <div className="rounded-3xl bg-tet-cream p-5 text-tet-red-dark shadow-xl">
        {data.claimed.length === 0 ? (
          <p className="text-center">
            Chưa ai bốc. Gửi link{" "}
            <a href={`/l/${id}`} className="font-semibold underline">
              {shareUrl}
            </a>{" "}
            cho mọi người nhé!
          </p>
        ) : (
          <ol className="divide-y divide-tet-red/10">
            {data.claimed.map((c, i) => (
              <li key={i} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-xs opacity-70">{new Date(c.claimedAt).toLocaleTimeString("vi-VN")}</p>
                </div>
                <p className="text-lg font-extrabold text-tet-red">{formatVnd(c.value)}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
      {error && <p className="text-center text-sm opacity-80">{error}</p>}
      <p className="text-center text-xs opacity-70">Tự cập nhật mỗi {POLL_MS / 1000} giây.</p>
    </main>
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
