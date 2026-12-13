# 🧧 Lì xì online

Gói phong bao lì xì (tiền ảo), gửi link cho bạn bè; người nhận nhập tên rồi bấm hoặc lắc điện thoại để bốc một bao.
Người gửi có link riêng để xem ai bốc được bao nhiêu, tự cập nhật.

## Chạy ở máy

```bash
npm install
npm run dev
```

Mở http://localhost:3000. Chưa cần Supabase: khi không có biến môi trường, dữ liệu được lưu trong bộ nhớ và mất khi tắt server.

Thử lắc trên điện thoại: mở bằng IP LAN của máy (ví dụ `http://192.168.1.10:3000`). Lưu ý iOS chỉ cho đọc cảm biến trên **HTTPS**,
nên muốn thử lắc trên iPhone thì deploy lên Vercel hoặc dùng tunnel (ngrok, cloudflared).

## Lưu thật bằng Supabase

1. Tạo project ở https://supabase.com.
2. SQL Editor → dán nội dung `supabase/schema.sql` → Run.
3. Chép `.env.example` thành `.env.local`, điền `SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY` (Project Settings → API).
4. Khởi động lại `npm run dev`.

Trình duyệt không bao giờ gọi Supabase trực tiếp; mọi thứ đi qua API route của Next.js bằng service role key.

## Cấu trúc

| Đường dẫn | Việc |
|---|---|
| `/` | Form tạo phong bao (`src/components/CreateForm.tsx`) |
| `/l/[id]` | Trang người nhận bốc bao (`src/components/ClaimView.tsx`) |
| `/l/[id]/ket-qua?key=…` | Bảng kết quả cho người gửi (`src/components/ResultsView.tsx`) |
| `src/app/api/envelopes/…` | API: tạo, xem, bốc, xem kết quả |
| `src/lib/store/` | Lớp lưu trữ: `memory.ts` (dev) và `supabase.ts` |
| `src/lib/split.ts` | Chia tiền đều hoặc ngẫu nhiên (bội số 1.000đ) |
| `src/lib/wishes.ts` | Danh sách câu chúc |
| `supabase/schema.sql` | Bảng và hàm `claim_packet` bốc bao nguyên tử |

## Chống gian lận (mức vui vẻ)

Mỗi trình duyệt có một mã thiết bị lưu trong `localStorage`, mỗi mã chỉ bốc được một bao.
Mở tab ẩn danh hay trình duyệt khác là bốc thêm được; với tiền ảo thì chấp nhận được.

## Cài về máy (PWA)

- `src/app/manifest.ts` → `/manifest.webmanifest`: tên, màu, icon của app.
- `public/sw.js`: service worker. File tĩnh lấy từ cache, trang lấy từ mạng trước (mất mạng thì hiện `/offline`), API không bao giờ cache.
  Sửa file này thì tăng `VERSION` ở đầu file để xoá cache cũ.
- `src/components/InstallPrompt.tsx`: thẻ "Cài Lì xì về máy" ở trang chủ. Android/Chrome có nút **Cài**; iPhone hiện hướng dẫn Chia sẻ → Thêm vào MH chính.
- Icon nằm ở `public/icon-*.png`, `src/app/icon.png`, `src/app/apple-icon.png`. Muốn đổi thì sửa rồi chạy `node scripts/gen-icons.mjs`.
- Service worker chỉ đăng ký ở bản production (`npm run build && npm start`), lúc `npm run dev` thì không.

## Bảng xếp hạng & thông báo đẩy

- Sau khi bốc, người nhận thấy bảng "🏆 Ai đỏ nhất?" (chỉ tên + số tiền), tự cập nhật mỗi 5 giây.
- Ở trang kết quả, người gửi bấm **🔔 Bật** để nhận thông báo mỗi khi có người bốc. Bấm vào thông báo mở thẳng trang kết quả.
- Cần 3 biến môi trường `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (xem `.env.example`).
  Thiếu thì nút thông báo tự ẩn, app vẫn chạy bình thường.
- iPhone chỉ nhận thông báo khi đã cài app về màn hình chính (iOS 16.4+).

## Nâng cấp database

Nếu đã chạy `supabase/schema.sql` từ bản cũ, chạy thêm các file trong `supabase/migrations/` theo thứ tự.

## Ý tưởng làm tiếp

- Chế độ "phần quà" (mỗi bao một món như "1 ly trà sữa")
- Realtime bằng Supabase Realtime thay cho polling 3 giây
