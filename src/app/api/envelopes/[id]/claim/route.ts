import { after, NextResponse } from "next/server";
import { withErrors } from "@/lib/api";
import { notifyClaim } from "@/lib/push";
import { store } from "@/lib/store";
import { randomWish } from "@/lib/wishes";

export const POST = withErrors(async (req: Request, ctx: RouteContext<"/api/envelopes/[id]/claim">) => {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);

  const name = String(body?.name ?? "").trim().slice(0, 40);
  const deviceId = String(body?.deviceId ?? "").trim().slice(0, 64);
  if (!name) return NextResponse.json({ error: "Bạn chưa nhập tên" }, { status: 400 });
  if (!deviceId) return NextResponse.json({ error: "Thiếu mã thiết bị" }, { status: 400 });

  const result = await store.claim(id, name, deviceId, randomWish());
  if (result === "not_found") {
    return NextResponse.json({ error: "Không tìm thấy phong bao" }, { status: 404 });
  }
  if (result === "empty") {
    return NextResponse.json({ error: "Hết bao rồi, chậm chân mất rồi 😢" }, { status: 409 });
  }

  if (!result.alreadyClaimed) {
    // Gửi thông báo sau khi đã trả kết quả, để người bốc không phải chờ.
    after(() => notifyClaim(id, result.claimedBy, result.value).catch((err) => console.error("[push]", err)));
  }
  return NextResponse.json(result);
});
