"use client";

import confetti from "canvas-confetti";
import Link from "next/link";
import { useState } from "react";
import { getDeviceId, saveClaim, useStoredClaim } from "@/lib/client-storage";
import { readJson } from "@/lib/read-json";
import { formatVnd } from "@/lib/format";
import type { PublicEnvelope } from "@/lib/store/types";
import { playChime, unlockAudio } from "@/lib/sound";
import { requestMotionPermission, useShake } from "@/lib/use-shake";
import { BankForm } from "./BankForm";
import { Leaderboard } from "./Leaderboard";
import { RedEnvelope } from "./RedEnvelope";

const MIN_OPEN_MS = 1200;

export function ClaimView({ envelope }: { envelope: PublicEnvelope }) {
  const claim = useStoredClaim(envelope.id);
  const [name, setName] = useState("");
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeOn, setShakeOn] = useState(false);
  const [shakeMsg, setShakeMsg] = useState<string | null>(null);

  const canClaim = !claim && !opening && name.trim().length > 0;

  async function open() {
    if (!canClaim) return;
    unlockAudio();
    setOpening(true);
    setError(null);
    try {
      const [res] = await Promise.all([
        fetch(`/api/envelopes/${envelope.id}/claim`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name: name.trim(), deviceId: getDeviceId() }),
        }),
        new Promise((r) => setTimeout(r, MIN_OPEN_MS)),
      ]);
      const data = await readJson<{ value: number; wish: string; claimedBy: string }>(res);
      if (!res.ok) throw new Error(data.error ?? "Có lỗi xảy ra");
      saveClaim(envelope.id, { value: data.value, wish: data.wish, claimedBy: data.claimedBy });
      celebrate();
      playChime();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setOpening(false);
    }
  }

  useShake(shakeOn && canClaim, open);

  async function enableShake() {
    unlockAudio();
    const ok = await requestMotionPermission();
    setShakeOn(ok);
    setShakeMsg(ok ? "Lắc mạnh điện thoại để bốc nào! 📳" : "Máy này không hỗ trợ lắc, bấm vào bao nhé.");
  }

  return (
    <main className="flex w-full max-w-md flex-col items-center gap-6 text-center">
      <header>
        <p className="opacity-90">Lì xì từ</p>
        <h1 className="text-3xl font-extrabold text-tet-gold">{envelope.senderName}</h1>
        {envelope.message && <p className="mt-2 italic">“{envelope.message}”</p>}
      </header>

      {claim ? (
        <>
          <Opened claim={claim} />
          {envelope.realMoney && (
            <BankForm envelopeId={envelope.id} senderName={envelope.senderName} claim={claim} />
          )}
          <Leaderboard envelopeId={envelope.id} />
        </>
      ) : (
        <>
          <button
            onClick={open}
            disabled={!canClaim}
            aria-label="Bốc phong bao"
            className="disabled:cursor-not-allowed"
          >
            <RedEnvelope className={opening ? "shake-hard" : canClaim ? "wiggle" : "opacity-80"} />
          </button>

          <p className="text-sm opacity-90">
            Còn {envelope.remaining}/{envelope.count} bao
            {envelope.realMoney && " · 💸 tiền thật, chuyển khoản qua VietQR"}
          </p>

          <div className="w-full space-y-3 rounded-3xl bg-tet-cream p-5 text-tet-red-dark shadow-xl">
            <input
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nhập tên của bạn trước nhé"
              className="w-full rounded-xl border-2 border-tet-red/20 bg-white px-3 py-2 text-center text-base outline-none focus:border-tet-red"
            />
            <div className="flex gap-2">
              <button
                onClick={open}
                disabled={!canClaim}
                className="flex-1 rounded-xl bg-tet-red py-3 font-extrabold text-tet-gold disabled:opacity-50"
              >
                {opening ? "Đang mở..." : "Bốc bao"}
              </button>
              {!shakeOn && (
                <button
                  onClick={enableShake}
                  className="rounded-xl border-2 border-tet-red px-4 text-sm font-semibold"
                >
                  📳 Bật lắc
                </button>
              )}
            </div>
            {shakeMsg && <p className="text-sm">{shakeMsg}</p>}
            {error && <p className="text-sm font-semibold">{error}</p>}
          </div>
        </>
      )}

      <Link href="/" className="text-sm underline opacity-80 hover:opacity-100">
        🧧 Tự gói phong bao lì xì của bạn
      </Link>
    </main>
  );
}

function Opened({ claim }: { claim: { value: number; wish: string; claimedBy: string } }) {
  return (
    <div className="pop-up w-full space-y-3 rounded-3xl border-4 border-tet-gold bg-tet-cream p-8 text-tet-red-dark shadow-2xl">
      <p className="font-semibold">{claim.claimedBy} bốc được</p>
      <p className="text-5xl font-extrabold text-tet-red">{formatVnd(claim.value)}</p>
      <p className="text-lg italic">{claim.wish}</p>
      <p className="pt-2 text-xs opacity-60">Mỗi máy chỉ bốc được một lần thôi nhé 😉</p>
    </div>
  );
}

function celebrate() {
  const colors = ["#f6c453", "#c8102e", "#fff7e6"];
  confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors });
  setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 60, origin: { x: 0 }, colors }), 250);
  setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 60, origin: { x: 1 }, colors }), 400);
}
