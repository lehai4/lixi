import { NextResponse } from "next/server";
import { withErrors } from "@/lib/api";
import { store } from "@/lib/store";

/** Người gửi đánh dấu một bao là đã chuyển khoản (hoặc bỏ đánh dấu). */
export const POST = withErrors(async (req: Request, ctx: RouteContext<"/api/envelopes/[id]/paid">) => {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);

  const key = String(body?.key ?? "");
  const packetId = String(body?.packetId ?? "");
  const paid = body?.paid === true;

  const ok = await store.setPaid(id, key, packetId, paid);
  if (!ok) return NextResponse.json({ error: "Sai link quản lý hoặc sai bao" }, { status: 404 });
  return NextResponse.json({ ok: true });
});
