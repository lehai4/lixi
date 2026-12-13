-- Chạy file này một lần trong Supabase: Dashboard → SQL Editor → New query → dán vào → Run.

create table if not exists envelopes (
  id          text primary key,
  sender_name text not null,
  message     text not null default '',
  mode        text not null check (mode in ('fixed', 'random')),
  count       int  not null check (count between 1 and 100),
  admin_key   text not null,
  created_at  timestamptz not null default now()
);

create table if not exists packets (
  id          uuid primary key default gen_random_uuid(),
  envelope_id text not null references envelopes(id) on delete cascade,
  value       int  not null check (value >= 0),
  claimed_by  text,
  device_id   text,
  wish        text,
  claimed_at  timestamptz
);

create index if not exists packets_envelope_idx on packets (envelope_id);
-- Mỗi thiết bị chỉ bốc được một bao trong một phong bao.
create unique index if not exists packets_one_per_device
  on packets (envelope_id, device_id) where device_id is not null;

-- Chỉ server (service role) được đọc/ghi. Bật RLS và không tạo policy nào
-- để khoá anon key, phòng khi lỡ để lộ ra trình duyệt.
alter table envelopes enable row level security;
alter table packets   enable row level security;

-- Bốc một bao còn trống một cách nguyên tử.
-- "for update skip locked" giúp hai người bốc cùng lúc không trúng cùng một bao.
create or replace function claim_packet(
  p_envelope_id text,
  p_name        text,
  p_device_id   text,
  p_wish        text
) returns jsonb
language plpgsql
as $$
declare
  v packets%rowtype;
begin
  if not exists (select 1 from envelopes where id = p_envelope_id) then
    return jsonb_build_object('status', 'not_found');
  end if;

  select * into v from packets
   where envelope_id = p_envelope_id and device_id = p_device_id;
  if found then
    return jsonb_build_object('status', 'already', 'value', v.value,
                              'wish', v.wish, 'claimed_by', v.claimed_by);
  end if;

  select * into v from packets
   where envelope_id = p_envelope_id and claimed_by is null
   order by random()
   limit 1
   for update skip locked;
  if not found then
    return jsonb_build_object('status', 'empty');
  end if;

  update packets
     set claimed_by = p_name, device_id = p_device_id, wish = p_wish, claimed_at = now()
   where id = v.id;

  return jsonb_build_object('status', 'ok', 'value', v.value,
                            'wish', p_wish, 'claimed_by', p_name);
exception
  -- Cùng một thiết bị bấm hai lần gần như đồng thời.
  when unique_violation then
    select * into v from packets
     where envelope_id = p_envelope_id and device_id = p_device_id;
    return jsonb_build_object('status', 'already', 'value', v.value,
                              'wish', v.wish, 'claimed_by', v.claimed_by);
end;
$$;

-- ===== Nâng cấp VietQR (giống supabase/migrations/002_vietqr.sql) =====
alter table envelopes
  add column if not exists real_money boolean not null default false;

alter table packets
  add column if not exists bank_bin     text,
  add column if not exists bank_account text,
  add column if not exists bank_holder  text,
  add column if not exists paid         boolean not null default false;
