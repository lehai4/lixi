"use client";

import { useEffect, useState } from "react";
import { getDeviceId } from "@/lib/client-storage";
import { formatVnd } from "@/lib/format";
import { readJson } from "@/lib/read-json";
import type { Board } from "@/lib/store/types";

const POLL_MS = 5000;
const MEDALS = ["🥇", "🥈", "🥉"];

/** Bảng "ai đỏ nhất" hiện sau khi đã bốc, tự cập nhật mỗi 5 giây. */
export function Leaderboard({ envelopeId }: { envelopeId: string }) {
  const [board, setBoard] = useState<Board | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(`/api/envelopes/${envelopeId}/board`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ deviceId: getDeviceId() }),
        });
        const data = await readJson<Board>(res);
        if (!cancelled && res.ok) setBoard(data);
      } catch {
        // Mất mạng thì giữ bảng cũ, lần sau thử lại.
      }
    }
    void load();
    const t = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [envelopeId]);

  if (!board || board.entries.length === 0) return null;

  const left = board.count - board.entries.length;

  return (
    <section className="w-full rounded-3xl bg-white/10 p-5 text-left">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-lg font-extrabold text-tet-gold">🏆 Ai đỏ nhất?</h2>
        <p className="text-xs opacity-80">{left > 0 ? `Còn ${left}/${board.count} bao` : "Đã bốc hết"}</p>
      </div>
      <ol className="space-y-1.5">
        {board.entries.map((e, i) => (
          <li
            key={i}
            className={`flex items-center gap-3 rounded-xl px-3 py-2 ${e.me ? "bg-tet-gold font-extrabold text-tet-red-dark" : "bg-white/5"}`}
          >
            <span className="w-7 text-center">{MEDALS[i] ?? i + 1}</span>
            <span className="min-w-0 flex-1 truncate">
              {e.name}
              {e.me && " (bạn)"}
            </span>
            <span className="font-extrabold">{formatVnd(e.value)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
