-- 紹介関係・会員種別・会員No.

create type public.member_type as enum ('free', 'paid');

alter table public.profiles
  add column member_no text unique,
  add column member_type public.member_type not null default 'free',
  add column referred_by_user_id uuid references auth.users(id) on delete set null;

create index profiles_member_no_idx on public.profiles(member_no);
create index profiles_referred_by_idx on public.profiles(referred_by_user_id);
