import { NextResponse } from "next/server";
import { withErrors } from "@/lib/api";
import { store } from "@/lib/store";
import { splitFixed, splitRandom, UNIT } from "@/lib/split";

const MAX_COUNT = 100;
const MAX_TOTAL = 100_000_000;

export const POST = withErrors(async (req: Request) => {
  const body = await req.json().catch(() => null);
  if (!body) return bad("Dữ liệu không hợp lệ");

  const senderName = String(body.senderName ?? "").trim().slice(0, 40);
  const message = String(body.message ?? "").trim().slice(0, 200);
  const mode = body.mode === "random" ? "random" : "fixed";
  const count = Math.floor(Number(body.count));
  const amount = Math.floor(Number(body.amount));
  const realMoney = body.realMoney === true;

  if (!senderName) return bad("Bạn chưa nhập tên người gửi");
  if (!(count >= 1 && count <= MAX_COUNT)) return bad(`Số bao phải từ 1 đến ${MAX_COUNT}`);
  if (!(amount >= UNIT)) return bad("Số tiền phải từ 1.000đ trở lên");

  const total = mode === "fixed" ? amount * count : amount;
  if (total > MAX_TOTAL) return bad("Tổng tiền quá lớn");
  if (mode === "random" && amount < count * UNIT) {
    return bad(`Tổng tiền phải ít nhất ${(count * UNIT).toLocaleString("vi-VN")}đ cho ${count} bao`);
  }

  const values = mode === "fixed" ? splitFixed(amount, count) : splitRandom(amount, count);
  const env = await store.createEnvelope({ senderName, message, mode, realMoney, values });
  return NextResponse.json({ id: env.id, adminKey: env.adminKey }, { status: 201 });
});

function bad(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}
