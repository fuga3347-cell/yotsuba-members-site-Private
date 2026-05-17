-- 通知テーブル

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null,
  p256dh_key text not null,
  auth_key text not null,
  user_agent text,
  device_label text,
  is_active boolean not null default true,
  last_used_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, endpoint)
);

create index ps_user_active_idx
  on public.push_subscriptions(user_id, is_active)
  where is_active = true;

create table public.notification_preferences (
  user_id uuid not null references auth.users(id) on delete cascade,
  category notification_category not null,
  push_enabled boolean not null default true,
  email_enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, category)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category notification_category not null,
  title text not null,
  body text not null,
  link_url text,
  related_resource_type text,
  related_resource_id uuid,
  status notification_status not null default 'pending',
  push_sent_at timestamptz,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index n_user_status_idx
  on public.notifications(user_id, status, created_at desc);
create index n_user_unread_idx
  on public.notifications(user_id, created_at desc)
  where read_at is null;
