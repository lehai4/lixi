import { NextResponse } from "next/server";
import { withErrors } from "@/lib/api";
import { store } from "@/lib/store";

export const GET = withErrors(async (_req: Request, ctx: RouteContext<"/api/envelopes/[id]">) => {
  const { id } = await ctx.params;
  const env = await store.getPublicEnvelope(id);
  if (!env) return NextResponse.json({ error: "Không tìm thấy phong bao" }, { status: 404 });
  return NextResponse.json(env);
});
