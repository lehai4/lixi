-- Nâng cấp VietQR. Chạy một lần trong Supabase SQL Editor nếu bạn đã chạy schema.sql trước đó.
-- An toàn khi chạy lại nhiều lần, và code cũ vẫn chạy bình thường sau khi chạy file này.

alter table envelopes
  add column if not exists real_money boolean not null default false;

alter table packets
  add column if not exists bank_bin     text,
  add column if not exists bank_account text,
  add column if not exists bank_holder  text,
  add column if not exists paid         boolean not null default false;
