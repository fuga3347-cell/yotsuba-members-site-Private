-- Row Level Security ポリシー

-- profiles
alter table public.profiles enable row level security;
create policy "profiles_select_self" on public.profiles for select using (id = auth.uid());
create policy "profiles_select_admin" on public.profiles for select using (public.is_admin());
create policy "profiles_update_self" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles_update_admin" on public.profiles for update
  using (public.is_admin()) with check (public.is_admin());
create policy "profiles_delete_admin" on public.profiles for delete using (public.is_admin());

-- admin_invitations
alter table public.admin_invitations enable row level security;
create policy "ai_admin_all" on public.admin_invitations for all
  using (public.is_admin()) with check (public.is_admin());

-- notices
alter table public.notices enable row level security;
create policy "notices_select_members" on public.notices for select
  using (is_published = true and public.is_approved_member());
create policy "notices_admin_all" on public.notices for all
  using (public.is_admin()) with check (public.is_admin());

-- events
alter table public.events enable row level security;
create policy "events_select_members" on public.events for select
  using (is_published = true and public.is_approved_member());
create policy "events_admin_all" on public.events for all
  using (public.is_admin()) with check (public.is_admin());

-- resources
alter table public.resources enable row level security;
create policy "resources_select_members" on public.resources for select
  using (is_published = true and visibility = 'members' and public.is_approved_member());
create policy "resources_admin_all" on public.resources for all
  using (public.is_admin()) with check (public.is_admin());

-- event_applications
alter table public.event_applications enable row level security;
create policy "ea_select_self" on public.event_applications for select using (user_id = auth.uid());
create policy "ea_insert_self" on public.event_applications for insert
  with check (user_id = auth.uid() and public.is_approved_member());
create policy "ea_delete_self" on public.event_applications for delete using (user_id = auth.uid());
create policy "ea_admin_all" on public.event_applications for all
  using (public.is_admin()) with check (public.is_admin());

-- inquiries
alter table public.inquiries enable row level security;
create policy "inq_insert_anyone" on public.inquiries for insert with check (true);
create policy "inq_admin_all" on public.inquiries for select using (public.is_admin());
create policy "inq_admin_update" on public.inquiries for update
  using (public.is_admin()) with check (public.is_admin());

-- rights
alter table public.rights enable row level security;
create policy "rights_select_members" on public.rights for select
  using (is_active = true and public.is_approved_member());
create policy "rights_admin_all" on public.rights for all
  using (public.is_admin()) with check (public.is_admin());

-- user_rights
alter table public.user_rights enable row level security;
create policy "ur_select_self" on public.user_rights for select using (user_id = auth.uid());
create policy "ur_admin_all" on public.user_rights for all
  using (public.is_admin()) with check (public.is_admin());

-- right_completion_notices
alter table public.right_completion_notices enable row level security;
create policy "rcn_select_self" on public.right_completion_notices for select using (user_id = auth.uid());
create policy "rcn_admin_all" on public.right_completion_notices for all
  using (public.is_admin()) with check (public.is_admin());

-- user_point_balances
alter table public.user_point_balances enable row level security;
create policy "upb_select_self" on public.user_point_balances for select using (user_id = auth.uid());
create policy "upb_admin_all" on public.user_point_balances for all
  using (public.is_admin()) with check (public.is_admin());

-- yotsuba_point_transactions
alter table public.yotsuba_point_transactions enable row level security;
create policy "ypt_select_self" on public.yotsuba_point_transactions for select using (user_id = auth.uid());
create policy "ypt_admin_all" on public.yotsuba_point_transactions for all
  using (public.is_admin()) with check (public.is_admin());

-- projects
alter table public.projects enable row level security;
create policy "projects_select_member_joined" on public.projects for select
  using (
    public.is_approved_member()
    and exists (
      select 1 from public.user_projects up
      where up.project_id = projects.id
        and up.user_id = auth.uid()
        and up.status <> 'ended'
    )
  );
create policy "projects_admin_all" on public.projects for all
  using (public.is_admin()) with check (public.is_admin());

-- user_projects
alter table public.user_projects enable row level security;
create policy "up_select_self" on public.user_projects for select using (user_id = auth.uid());
create policy "up_admin_all" on public.user_projects for all
  using (public.is_admin()) with check (public.is_admin());

-- user_project_shares
alter table public.user_project_shares enable row level security;
create policy "ups_select_self" on public.user_project_shares for select using (user_id = auth.uid());
create policy "ups_admin_all" on public.user_project_shares for all
  using (public.is_admin()) with check (public.is_admin());

-- project_dividend_periods
alter table public.project_dividend_periods enable row level security;
create policy "pdp_admin_all" on public.project_dividend_periods for all
  using (public.is_admin()) with check (public.is_admin());

-- dividend_records
alter table public.dividend_records enable row level security;
create policy "dr_select_self" on public.dividend_records for select using (user_id = auth.uid());
create policy "dr_admin_all" on public.dividend_records for all
  using (public.is_admin()) with check (public.is_admin());

-- transfer_batches（会員 UPDATE ポリシーなし: confirm は RPC 経由のみ）
alter table public.transfer_batches enable row level security;
create policy "tb_select_self" on public.transfer_batches for select using (user_id = auth.uid());
create policy "tb_admin_all" on public.transfer_batches for all
  using (public.is_admin()) with check (public.is_admin());

-- transfer_batch_items
alter table public.transfer_batch_items enable row level security;
create policy "tbi_select_self" on public.transfer_batch_items for select
  using (exists (
    select 1 from public.transfer_batches tb
    where tb.id = transfer_batch_items.transfer_batch_id
      and tb.user_id = auth.uid()
  ));
create policy "tbi_admin_all" on public.transfer_batch_items for all
  using (public.is_admin()) with check (public.is_admin());

-- push_subscriptions
alter table public.push_subscriptions enable row level security;
create policy "ps_select_self" on public.push_subscriptions for select using (user_id = auth.uid());
create policy "ps_modify_self" on public.push_subscriptions for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "ps_admin_select" on public.push_subscriptions for select using (public.is_admin());

-- notification_preferences
alter table public.notification_preferences enable row level security;
create policy "np_modify_self" on public.notification_preferences for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- notifications
alter table public.notifications enable row level security;
create policy "n_select_self" on public.notifications for select using (user_id = auth.uid());
create policy "n_update_read_self" on public.notifications for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "n_admin_all" on public.notifications for all
  using (public.is_admin()) with check (public.is_admin());
