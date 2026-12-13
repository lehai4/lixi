import { NextResponse } from "next/server";
import { withErrors } from "@/lib/api";
import { isKnownBin, normalizeHolder } from "@/lib/banks";
import { store } from "@/lib/store";

/** Người nhận gắn số tài khoản vào bao mình đã bốc, để người gửi quét QR chuyển tiền. */
export const POST = withErrors(async (req: Request, ctx: RouteContext<"/api/envelopes/[id]/bank">) => {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);

  const deviceId = String(body?.deviceId ?? "").trim().slice(0, 64);
  const bin = String(body?.bin ?? "").trim();
  const account = String(body?.account ?? "").replace(/\s/g, "");
  const holder = normalizeHolder(String(body?.holder ?? ""));

  if (!deviceId) return bad("Thiếu mã thiết bị");
  if (!isKnownBin(bin)) return bad("Bạn chưa chọn ngân hàng");
  if (!/^[0-9A-Za-z]{4,20}$/.test(account)) return bad("Số tài khoản không hợp lệ");
  if (!holder) return bad("Bạn chưa nhập tên chủ tài khoản");

  const env = await store.getPublicEnvelope(id);
  if (!env) return NextResponse.json({ error: "Không tìm thấy phong bao" }, { status: 404 });
  if (!env.realMoney) return bad("Phong bao này không chuyển tiền thật");

  const ok = await store.setBank(id, deviceId, { bin, account, holder });
  if (!ok) return bad("Bạn cần bốc bao trước đã");
  return NextResponse.json({ ok: true, holder });
});

function bad(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}
