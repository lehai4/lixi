import { NextResponse, type NextRequest } from "next/server";
import { withErrors } from "@/lib/api";
import { store } from "@/lib/store";

export const GET = withErrors(async (req: NextRequest, ctx: RouteContext<"/api/envelopes/[id]/results">) => {
  const { id } = await ctx.params;
  const key = req.nextUrl.searchParams.get("key") ?? "";

  const data = await store.getResults(id, key);
  if (!data) return NextResponse.json({ error: "Sai link quản lý" }, { status: 404 });

  const { envelope, packets } = data;
  const claimed = packets
    .filter((p) => p.claimedBy)
    .sort((a, b) => (a.claimedAt! < b.claimedAt! ? -1 : 1))
    .map((p) => ({
      id: p.id,
      name: p.claimedBy,
      value: p.value,
      wish: p.wish,
      claimedAt: p.claimedAt,
      bank: p.bank,
      paid: p.paid,
    }));

  return NextResponse.json({
    senderName: envelope.senderName,
    message: envelope.message,
    mode: envelope.mode,
    count: envelope.count,
    realMoney: envelope.realMoney,
    total: packets.reduce((s, p) => s + p.value, 0),
    claimedTotal: claimed.reduce((s, p) => s + p.value, 0),
    claimed,
  });
});
