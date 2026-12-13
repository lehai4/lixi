import { NextResponse } from "next/server";

/**
 * Bọc route handler: lỗi bất ngờ (ví dụ Supabase cấu hình sai, chưa chạy schema.sql)
 * được ghi vào log và trả về JSON có thông báo, thay vì 500 rỗng.
 */
export function withErrors<A extends unknown[]>(handler: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (err) {
      console.error("[api]", err);
      return NextResponse.json({ error: `Lỗi máy chủ: ${describe(err)}` }, { status: 500 });
    }
  };
}

function describe(err: unknown): string {
  if (err instanceof Error) return err.message;
  // Lỗi của supabase-js là object thường có field message.
  if (err && typeof err === "object" && "message" in err) return String(err.message);
  return String(err);
}
