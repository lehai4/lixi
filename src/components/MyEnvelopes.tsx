"use client";

import { useState } from "react";
import { removeMyEnvelope, useMyEnvelopes, type MyEnvelope } from "@/lib/client-storage";
import { formatVnd } from "@/lib/format";

/** Danh sách phong bao đã tạo trên máy này, để không bao giờ mất link xem kết quả. */
export function MyEnvelopes() {
  const list = useMyEnvelopes();
  if (list.length === 0) return null;

  return (
    <section className="w-full space-y-3">
      <h2 className="text-lg font-extrabold text-tet-gold">Phong bao của bạn</h2>
      <ul className="space-y-2">
        {list.map((e) => (
          <Item key={e.id} env={e} />
        ))}
      </ul>
      <p className="text-xs opacity-70">Danh sách chỉ lưu trên trình duyệt này.</p>
    </section>
  );
}

function Item({ env }: { env: MyEnvelope }) {
  const [copied, setCopied] = useState(false);
  const sharePath = `/l/${env.id}`;
  const adminPath = `/l/${env.id}/ket-qua?key=${env.adminKey}`;
  const date = new Date(env.createdAt).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });

  return (
    <li className="flex items-center gap-3 rounded-2xl bg-white/10 p-3">
      <span className="text-2xl">🧧</span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{env.senderName}</p>
        <p className="truncate text-xs opacity-80">
          {env.count} bao · {formatVnd(env.total)}
          {env.realMoney && " · 💸"} · {date}
        </p>
      </div>
      <button
        onClick={async () => {
          await navigator.clipboard.writeText(window.location.origin + sharePath);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="rounded-lg bg-white/15 px-3 py-1.5 text-sm"
      >
        {copied ? "Đã chép" : "Chép link"}
      </button>
      <a href={adminPath} className="rounded-lg bg-tet-gold px-3 py-1.5 text-sm font-semibold text-tet-red-dark">
        Kết quả
      </a>
      <button
        onClick={() => {
          if (confirm("Xoá phong bao này khỏi danh sách trên máy? (Link vẫn còn dùng được)")) {
            removeMyEnvelope(env.id);
          }
        }}
        aria-label="Xoá khỏi danh sách"
        className="px-1 text-lg opacity-60 hover:opacity-100"
      >
        ×
      </button>
    </li>
  );
}
