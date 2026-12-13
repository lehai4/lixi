import { NextResponse } from "next/server";
import { withErrors } from "@/lib/api";
import { store } from "@/lib/store";

/**
 * Bảng xếp hạng ai bốc được nhiều nhất. Chỉ thiết bị đã bốc mới xem được,
 * và chỉ có tên + số tiền (không có câu chúc hay tài khoản ngân hàng).
 * Dùng POST để mã thiết bị không nằm trên URL.
 */
export const POST = withErrors(async (req: Request, ctx: RouteContext<"/api/envelopes/[id]/board">) => {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const deviceId = String(body?.deviceId ?? "").trim().slice(0, 64);
  if (!deviceId) return NextResponse.json({ error: "Thiếu mã thiết bị" }, { status: 400 });

  const board = await store.getBoard(id, deviceId);
  if (!board) return NextResponse.json({ error: "Bốc bao trước rồi mới xem được bảng nhé" }, { status: 403 });
  return NextResponse.json(board);
});
