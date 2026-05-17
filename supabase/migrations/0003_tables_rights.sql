-- 権利・完了通知書テーブル

create table public.rights (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_rights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  right_id uuid not null references public.rights(id) on delete cascade,
  status right_status not null default 'not_acquired',
  acquired_at timestamptz,
  completed_at timestamptz,
  expires_at timestamptz,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, right_id)
);

create index user_rights_user_idx on public.user_rights(user_id);
create index user_rights_status_idx on public.user_rights(status);

create table public.right_completion_notices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  right_id uuid not null references public.rights(id) on delete cascade,
  title text not null,
  file_path text not null,
  status notice_confirm_status not null default 'unconfirmed',
  issued_at timestamptz not null default now(),
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index rcn_user_idx on public.right_completion_notices(user_id);
create index rcn_status_idx on public.right_completion_notices(status);
