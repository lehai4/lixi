-- Thông báo đẩy cho người gửi. Chạy một lần trong Supabase SQL Editor.
-- An toàn khi chạy lại nhiều lần; code cũ vẫn chạy bình thường sau khi chạy file này.

create table if not exists push_subscriptions (
  envelope_id text not null references envelopes(id) on delete cascade,
  endpoint    text not null,
  p256dh      text not null,
  auth        text not null,
  created_at  timestamptz not null default now(),
  primary key (envelope_id, endpoint)
);

-- Chỉ server (service role) được đọc/ghi, giống các bảng khác.
alter table push_subscriptions enable row level security;
