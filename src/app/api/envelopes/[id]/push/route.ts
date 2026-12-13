import { NextResponse } from "next/server";
import { withErrors } from "@/lib/api";
import { pushEnabled } from "@/lib/push";
import { store } from "@/lib/store";

/** Người gửi (có khoá quản lý) đăng ký nhận thông báo khi có người bốc bao. */
export const POST = withErrors(async (req: Request, ctx: RouteContext<"/api/envelopes/[id]/push">) => {
  const { id } = await ctx.params;
  if (!pushEnabled) return NextResponse.json({ error: "Máy chủ chưa bật thông báo đẩy" }, { status: 501 });

  const body = await req.json().catch(() => null);
  const key = String(body?.key ?? "");
  const sub = body?.subscription;
  const endpoint = String(sub?.endpoint ?? "");
  const p256dh = String(sub?.keys?.p256dh ?? "");
  const auth = String(sub?.keys?.auth ?? "");
  if (!endpoint.startsWith("https://") || !p256dh || !auth) {
    return NextResponse.json({ error: "Thông tin đăng ký không hợp lệ" }, { status: 400 });
  }

  const ok = await store.addPushSubscription(id, key, { endpoint, p256dh, auth });
  if (!ok) return NextResponse.json({ error: "Sai link quản lý" }, { status: 404 });
  return NextResponse.json({ ok: true });
});

/** Tắt thông báo cho máy này. */
export const DELETE = withErrors(async (req: Request, ctx: RouteContext<"/api/envelopes/[id]/push">) => {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const key = String(body?.key ?? "");
  const endpoint = String(body?.endpoint ?? "");

  if (!(await store.getResults(id, key))) {
    return NextResponse.json({ error: "Sai link quản lý" }, { status: 404 });
  }
  await store.removePushSubscription(id, endpoint);
  return NextResponse.json({ ok: true });
});
