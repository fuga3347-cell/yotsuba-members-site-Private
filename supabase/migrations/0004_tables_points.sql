-- ポイントテーブル

create table public.user_point_balances (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_points integer not null default 0,
  total_earned_points integer not null default 0,
  total_used_points integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint current_points_nonneg check (current_points >= 0)
);

create table public.yotsuba_point_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type point_transaction_type not null,
  points integer not null,
  balance_after integer not null,
  title text not null,
  description text,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint balance_after_nonneg check (balance_after >= 0)
);

create index ypt_user_idx on public.yotsuba_point_transactions(user_id, occurred_at desc);
