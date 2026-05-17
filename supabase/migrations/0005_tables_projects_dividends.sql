-- 案件・配当・振込テーブル

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text,
  status project_status not null default 'active',
  start_date date,
  end_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_date_order check (
    start_date is null or end_date is null or start_date <= end_date
  )
);

create index projects_status_idx on public.projects(status);

create table public.user_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  status user_project_status not null default 'active',
  joined_at timestamptz,
  left_at timestamptz,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, project_id)
);

create index user_projects_user_idx on public.user_projects(user_id);
create index user_projects_project_idx on public.user_projects(project_id);

create table public.user_project_shares (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  share_type share_type not null,
  share_value numeric(14, 6) not null,
  effective_from date not null,
  effective_to date,
  termination_type termination_type not null default 'none',
  max_occurrences integer,
  occurrences_used integer not null default 0,
  termination_condition jsonb,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint share_value_nonneg check (share_value >= 0),
  constraint rate_max check (share_type <> 'rate' or share_value <= 1),
  constraint amount_integer check (share_type <> 'amount' or share_value = floor(share_value)),
  constraint unit_integer check (share_type <> 'unit' or share_value = floor(share_value)),
  constraint effective_order check (effective_to is null or effective_from < effective_to),

  constraint termination_consistency check (
    (termination_type = 'none' and max_occurrences is null and termination_condition is null)
    or (termination_type = 'date' and max_occurrences is null and termination_condition is null)
    or (termination_type = 'count' and max_occurrences is not null and max_occurrences > 0)
    or (termination_type = 'conditional' and termination_condition is not null)
  ),
  constraint occurrences_within_max check (
    max_occurrences is null or occurrences_used <= max_occurrences
  ),
  constraint termination_only_for_amount check (
    share_type = 'amount' or termination_type = 'none'
  )
);

create unique index user_project_shares_active_uniq
  on public.user_project_shares (user_id, project_id, share_type)
  where effective_to is null;

create index ups_lookup_idx
  on public.user_project_shares (user_id, project_id, share_type, effective_from desc);

create table public.project_dividend_periods (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  period_start date not null,
  period_end date not null,
  total_rate_pool integer,
  unit_price integer,
  status text not null default 'draft',
  calculated_at timestamptz,
  source_file_path text,
  source_note text,
  locked_at timestamptz,
  locked_by uuid references auth.users(id) on delete set null,
  rounding_residual integer not null default 0,
  rounding_strategy text not null default 'truncate',
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint period_order check (period_start <= period_end),
  constraint pool_nonneg check (total_rate_pool is null or total_rate_pool >= 0),
  constraint unit_price_nonneg check (unit_price is null or unit_price >= 0),
  unique (project_id, period_start, period_end)
);

create index pdp_project_period_idx
  on public.project_dividend_periods(project_id, period_end desc);

create table public.dividend_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  period_start date not null,
  period_end date not null,
  amount integer not null,
  status dividend_status not null default 'pending',
  scheduled_payment_date date,
  paid_at timestamptz,
  is_adjustment boolean not null default false,
  target_period_id uuid references public.project_dividend_periods(id),
  adjustment_reason adjustment_reason,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint dr_period_order check (period_start <= period_end),
  constraint dr_amount_check check (
    (is_adjustment = true) or (amount >= 0)
  )
);

create index dr_user_idx on public.dividend_records(user_id, status);
create index dr_project_idx on public.dividend_records(project_id);
create index dr_user_period_idx on public.dividend_records(user_id, period_end desc);
create index dr_user_period_status_idx
  on public.dividend_records(user_id, period_end desc, status);
create index dr_adjustment_idx
  on public.dividend_records(is_adjustment, target_period_id)
  where is_adjustment = true;

create table public.transfer_batches (
  id uuid primary key default gen_random_uuid(),
  transfer_number text unique not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  total_amount integer not null default 0,
  status transfer_status not null default 'scheduled',
  scheduled_transfer_date date,
  transferred_at timestamptz,
  confirmation_status transfer_confirmation_status not null default 'unconfirmed',
  confirmed_at timestamptz,
  confirmed_by uuid references auth.users(id) on delete set null,
  pdf_file_path text,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tb_total_nonneg check (total_amount >= 0)
);

create index tb_user_idx on public.transfer_batches(user_id, status);
create index tb_scheduled_date_idx
  on public.transfer_batches(scheduled_transfer_date);

create table public.transfer_batch_items (
  id uuid primary key default gen_random_uuid(),
  transfer_batch_id uuid not null references public.transfer_batches(id) on delete cascade,
  dividend_record_id uuid not null references public.dividend_records(id) on delete restrict,
  amount integer not null,
  created_at timestamptz not null default now(),
  unique (transfer_batch_id, dividend_record_id),
  unique (dividend_record_id)
);

create index tbi_batch_idx on public.transfer_batch_items(transfer_batch_id);

-- ダッシュボード集計用 VIEW
create or replace view public.v_user_dividend_summary
with (security_invoker = on) as
select
  user_id,
  coalesce(sum(amount) filter (where status in ('pending', 'scheduled', 'paid')), 0)::int
    as total_scheduled_amount,
  coalesce(sum(amount) filter (where status = 'paid'), 0)::int
    as total_paid_amount,
  coalesce(sum(amount) filter (where status in ('pending', 'scheduled')), 0)::int
    as total_unpaid_amount,
  count(distinct project_id) as project_count
from public.dividend_records
group by user_id;

create or replace view public.v_user_next_transfer
with (security_invoker = on) as
select distinct on (user_id)
  user_id,
  id as next_transfer_batch_id,
  transfer_number,
  scheduled_transfer_date,
  total_amount
from public.transfer_batches
where status = 'scheduled' and scheduled_transfer_date is not null
order by user_id, scheduled_transfer_date asc;
