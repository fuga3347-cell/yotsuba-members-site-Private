-- RPC 関数（業務ロジック）

-- ポイント増減
create or replace function public.apply_point_transaction(
  p_user_id uuid,
  p_type point_transaction_type,
  p_points integer,
  p_title text,
  p_description text default null
) returns public.yotsuba_point_transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_current integer;
  v_new integer;
  v_delta integer;
  v_tx public.yotsuba_point_transactions;
begin
  if p_points <= 0 then
    raise exception 'points must be positive';
  end if;

  v_delta := case p_type
    when 'earn' then p_points
    when 'use' then -p_points
    when 'expire' then -p_points
    when 'adjust' then p_points
  end;

  insert into public.user_point_balances(user_id)
    values (p_user_id) on conflict (user_id) do nothing;

  select current_points into v_current
    from public.user_point_balances
    where user_id = p_user_id for update;

  v_new := v_current + v_delta;
  if v_new < 0 then
    raise exception 'insufficient points: current=%, delta=%', v_current, v_delta;
  end if;

  update public.user_point_balances
    set current_points = v_new,
        total_earned_points = total_earned_points + greatest(v_delta, 0),
        total_used_points = total_used_points + greatest(-v_delta, 0),
        updated_at = now()
  where user_id = p_user_id;

  insert into public.yotsuba_point_transactions(
    user_id, type, points, balance_after, title, description
  ) values (
    p_user_id, p_type, p_points, v_new, p_title, p_description
  ) returning * into v_tx;

  return v_tx;
end;
$$;

-- 過去日時点の share 取得
create or replace function public.get_active_share(
  p_user_id uuid,
  p_project_id uuid,
  p_as_of date
) returns public.user_project_shares
language sql
stable
security invoker
as $$
  select * from public.user_project_shares
  where user_id = p_user_id and project_id = p_project_id
    and effective_from <= p_as_of
    and (effective_to is null or effective_to > p_as_of)
  order by effective_from desc limit 1;
$$;

-- 配当率変更
create or replace function public.apply_share_change(
  p_user_id uuid, p_project_id uuid, p_share_type share_type,
  p_new_value numeric, p_effective_from date,
  p_note text default null,
  p_allow_retroactive boolean default false,
  p_termination_type termination_type default 'none',
  p_max_occurrences integer default null,
  p_termination_condition jsonb default null
) returns public.user_project_shares
language plpgsql
security definer
set search_path = public
as $$
declare
  v_new public.user_project_shares;
  v_old_id uuid;
  v_locked_count integer;
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;
  if p_share_type <> 'amount' and p_termination_type <> 'none' then
    raise exception 'termination_type is only allowed for share_type=amount';
  end if;

  select count(*) into v_locked_count
    from public.project_dividend_periods
    where project_id = p_project_id and status = 'locked'
      and period_end >= p_effective_from;
  if v_locked_count > 0 and not p_allow_retroactive then
    raise exception 'retroactive change affects % locked period(s); set p_allow_retroactive=true to proceed', v_locked_count;
  end if;

  select id into v_old_id
    from public.user_project_shares
    where user_id = p_user_id and project_id = p_project_id
      and share_type = p_share_type and effective_to is null;
  if v_old_id is not null then
    update public.user_project_shares
      set effective_to = p_effective_from, updated_at = now()
      where id = v_old_id;
  end if;

  insert into public.user_project_shares(
    user_id, project_id, share_type, share_value, effective_from,
    termination_type, max_occurrences, termination_condition, note
  ) values (
    p_user_id, p_project_id, p_share_type, p_new_value, p_effective_from,
    p_termination_type, p_max_occurrences, p_termination_condition,
    case when p_allow_retroactive
         then coalesce(p_note || ' | ', '') || format('[retroactive by %s at %s]', auth.uid(), now())
         else p_note end
  ) returning * into v_new;

  return v_new;
end;
$$;

-- amount share の支払判定
create or replace function public.should_pay_amount_share(
  p_share_id uuid, p_period_end date
) returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_share public.user_project_shares;
begin
  select * into v_share from public.user_project_shares where id = p_share_id;

  if v_share.id is null or v_share.share_type <> 'amount' then return false; end if;
  if v_share.effective_from > p_period_end then return false; end if;
  if v_share.effective_to is not null and v_share.effective_to <= p_period_end then
    return false;
  end if;

  if v_share.termination_type = 'count' then
    if v_share.occurrences_used >= v_share.max_occurrences then return false; end if;
  end if;

  return true;
end;
$$;

-- 月次期間一括作成
create or replace function public.ensure_monthly_periods(
  p_year integer, p_month integer
) returns setof public.project_dividend_periods
language plpgsql
security definer
set search_path = public
as $$
declare
  v_period_start date;
  v_period_end date;
  v_project record;
  v_existing public.project_dividend_periods;
  v_new public.project_dividend_periods;
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;

  v_period_start := make_date(p_year, p_month, 1);
  v_period_end := (v_period_start + interval '1 month' - interval '1 day')::date;

  for v_project in
    select id from public.projects where status = 'active'
  loop
    select * into v_existing
      from public.project_dividend_periods
      where project_id = v_project.id
        and period_start = v_period_start and period_end = v_period_end;

    if v_existing.id is not null then
      return next v_existing;
    else
      insert into public.project_dividend_periods(
        project_id, period_start, period_end, status
      ) values (
        v_project.id, v_period_start, v_period_end, 'draft'
      ) returning * into v_new;
      return next v_new;
    end if;
  end loop;
end;
$$;

-- 配当明細生成
create or replace function public.generate_dividend_records_for_period(
  p_period_id uuid
) returns setof public.dividend_records
language plpgsql
security definer
set search_path = public
as $$
declare
  v_period public.project_dividend_periods;
  v_share public.user_project_shares;
  v_amount integer;
  v_user record;
  v_record public.dividend_records;
  v_total_distributed integer := 0;
  v_total_rate_share_value numeric := 0;
  v_residual integer := 0;
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;

  select * into v_period
    from public.project_dividend_periods
    where id = p_period_id for update;

  if v_period.id is null then
    raise exception 'period not found';
  end if;
  if v_period.status = 'locked' then
    raise exception 'period is locked; cannot regenerate';
  end if;

  -- count型 amount share の occurrences_used を巻き戻す
  update public.user_project_shares ups
    set occurrences_used = occurrences_used - 1,
        effective_to = case when occurrences_used - 1 < max_occurrences then null else effective_to end,
        updated_at = now()
    where ups.share_type = 'amount'
      and ups.termination_type = 'count'
      and exists (
        select 1 from public.dividend_records dr
        where dr.user_id = ups.user_id and dr.project_id = ups.project_id
          and dr.period_start = v_period.period_start
          and dr.period_end = v_period.period_end and dr.status = 'pending'
      );

  delete from public.dividend_records
    where project_id = v_period.project_id
      and period_start = v_period.period_start
      and period_end = v_period.period_end
      and status = 'pending';

  for v_user in
    select distinct up.user_id from public.user_projects up
    where up.project_id = v_period.project_id and up.status = 'active'
  loop
    v_share := public.get_active_share(v_user.user_id, v_period.project_id, v_period.period_end);
    if v_share.id is null then continue; end if;

    if v_share.share_type = 'rate' then
      if v_period.total_rate_pool is null then
        raise exception 'total_rate_pool is required for rate-type shares (period %)', p_period_id;
      end if;
      v_amount := floor(v_period.total_rate_pool * v_share.share_value)::integer;
      v_total_rate_share_value := v_total_rate_share_value + v_share.share_value;
      v_total_distributed := v_total_distributed + v_amount;

    elsif v_share.share_type = 'unit' then
      if v_period.unit_price is null then
        raise exception 'unit_price is required for unit-type shares (period %)', p_period_id;
      end if;
      v_amount := (v_period.unit_price * v_share.share_value)::integer;

    elsif v_share.share_type = 'amount' then
      if not public.should_pay_amount_share(v_share.id, v_period.period_end) then
        continue;
      end if;
      v_amount := v_share.share_value::integer;

      if v_share.termination_type = 'count' then
        update public.user_project_shares
          set occurrences_used = occurrences_used + 1, updated_at = now()
          where id = v_share.id;

        if v_share.occurrences_used + 1 >= v_share.max_occurrences then
          update public.user_project_shares
            set effective_to = v_period.period_end + interval '1 day', updated_at = now()
            where id = v_share.id;
        end if;
      end if;
    end if;

    if v_amount > 0 then
      insert into public.dividend_records(
        user_id, project_id, period_start, period_end, amount, status, note
      ) values (
        v_user.user_id, v_period.project_id, v_period.period_start, v_period.period_end,
        v_amount, 'pending',
        format('auto-generated: share_type=%s, share_value=%s', v_share.share_type, v_share.share_value)
      ) returning * into v_record;
      return next v_record;
    end if;
  end loop;

  if v_period.total_rate_pool is not null then
    v_residual := floor(v_period.total_rate_pool * v_total_rate_share_value)::integer - v_total_distributed;
    if v_residual < 0 then v_residual := 0; end if;
  end if;

  update public.project_dividend_periods
    set status = 'calculated', calculated_at = now(),
        rounding_residual = v_residual,
        rounding_strategy = 'truncate', updated_at = now()
    where id = p_period_id;

  return;
end;
$$;

-- 期間ロック
create or replace function public.lock_dividend_period(p_period_id uuid)
returns public.project_dividend_periods
language plpgsql
security definer
set search_path = public
as $$
declare
  v_period public.project_dividend_periods;
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;

  select * into v_period
    from public.project_dividend_periods
    where id = p_period_id for update;
  if v_period.id is null then raise exception 'period not found'; end if;
  if v_period.status = 'locked' then raise exception 'already locked'; end if;
  if v_period.status <> 'calculated' then
    raise exception 'period must be calculated before locking';
  end if;
  if v_period.source_file_path is null and v_period.source_note is null then
    raise exception 'source_file_path or source_note is required to lock the period';
  end if;

  update public.project_dividend_periods
    set status = 'locked', locked_at = now(),
        locked_by = auth.uid(), updated_at = now()
    where id = p_period_id returning * into v_period;
  return v_period;
end;
$$;

-- 振込バッチ作成
create or replace function public.create_transfer_batch(
  p_user_id uuid, p_dividend_ids uuid[],
  p_scheduled_transfer_date date default null,
  p_note text default null
) returns public.transfer_batches
language plpgsql
security definer
set search_path = public
as $$
declare
  v_batch public.transfer_batches;
  v_transfer_number text;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if p_user_id is null or array_length(p_dividend_ids, 1) is null then
    raise exception 'user_id and dividend_ids required';
  end if;

  if exists (
    select 1 from public.dividend_records
    where id = any(p_dividend_ids) and user_id <> p_user_id
  ) then raise exception 'some dividend records belong to other users'; end if;

  if exists (
    select 1 from public.dividend_records
    where id = any(p_dividend_ids) and status = 'cancelled'
  ) then raise exception 'cancelled dividends cannot be batched'; end if;

  if exists (
    select 1 from public.transfer_batch_items
    where dividend_record_id = any(p_dividend_ids)
  ) then raise exception 'some dividends already belong to a transfer batch'; end if;

  v_transfer_number := 'TR-' || to_char(now(), 'YYYYMMDD') || '-' ||
                       lpad((floor(random() * 10000))::text, 4, '0');

  insert into public.transfer_batches(
    transfer_number, user_id, scheduled_transfer_date, note
  ) values (
    v_transfer_number, p_user_id, p_scheduled_transfer_date, p_note
  ) returning * into v_batch;

  insert into public.transfer_batch_items(transfer_batch_id, dividend_record_id, amount)
  select v_batch.id, dr.id, dr.amount
    from public.dividend_records dr where dr.id = any(p_dividend_ids);

  update public.dividend_records
    set status = 'scheduled',
        scheduled_payment_date = coalesce(scheduled_payment_date, p_scheduled_transfer_date),
        updated_at = now()
    where id = any(p_dividend_ids);

  select * into v_batch from public.transfer_batches where id = v_batch.id;
  return v_batch;
end;
$$;

-- 振込済化
create or replace function public.mark_transfer_as_transferred(
  p_batch_id uuid, p_transferred_at timestamptz default now()
) returns public.transfer_batches
language plpgsql
security definer
set search_path = public
as $$
declare
  v_batch public.transfer_batches;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;

  update public.transfer_batches
    set status = 'transferred', transferred_at = p_transferred_at,
        updated_at = now()
    where id = p_batch_id and status = 'scheduled'
    returning * into v_batch;
  if v_batch.id is null then
    raise exception 'batch not found or not in scheduled state';
  end if;

  update public.dividend_records
    set status = 'paid', paid_at = p_transferred_at, updated_at = now()
    where id in (
      select dividend_record_id from public.transfer_batch_items
      where transfer_batch_id = p_batch_id
    );

  return v_batch;
end;
$$;

-- 会員による振込確認
create or replace function public.confirm_transfer_by_member(p_batch_id uuid)
returns public.transfer_batches
language plpgsql
security definer
set search_path = public
as $$
declare
  v_batch public.transfer_batches;
  v_uid uuid;
begin
  v_uid := auth.uid();
  if v_uid is null then raise exception 'not authenticated'; end if;

  update public.transfer_batches
    set confirmation_status = 'confirmed', confirmed_at = now(),
        confirmed_by = v_uid, updated_at = now()
    where id = p_batch_id and user_id = v_uid
      and status = 'transferred' and confirmation_status = 'unconfirmed'
    returning * into v_batch;

  if v_batch.id is null then
    raise exception 'batch not found, not yours, or not eligible';
  end if;
  return v_batch;
end;
$$;

grant execute on function public.confirm_transfer_by_member(uuid) to authenticated;

-- 通知既読化
create or replace function public.mark_notification_as_read(p_notification_id uuid)
returns public.notifications
language plpgsql
security definer
set search_path = public
as $$
declare
  v_notif public.notifications;
  v_uid uuid;
begin
  v_uid := auth.uid();
  if v_uid is null then raise exception 'not authenticated'; end if;

  update public.notifications
    set read_at = now(), status = 'read'
    where id = p_notification_id and user_id = v_uid
    returning * into v_notif;

  if v_notif.id is null then
    raise exception 'notification not found or not yours';
  end if;
  return v_notif;
end;
$$;

grant execute on function public.mark_notification_as_read(uuid) to authenticated;

-- 通知書確認済み化
create or replace function public.mark_notice_confirmed(p_notice_id uuid)
returns public.right_completion_notices
language plpgsql
security definer
set search_path = public
as $$
declare
  v_notice public.right_completion_notices;
  v_uid uuid;
begin
  v_uid := auth.uid();
  if v_uid is null then raise exception 'not authenticated'; end if;

  update public.right_completion_notices
    set status = 'confirmed', confirmed_at = now(), updated_at = now()
    where id = p_notice_id and user_id = v_uid and status = 'unconfirmed'
    returning * into v_notice;

  if v_notice.id is null then
    raise exception 'notice not found, not yours, or already confirmed';
  end if;
  return v_notice;
end;
$$;

grant execute on function public.mark_notice_confirmed(uuid) to authenticated;

-- Push 購読登録
create or replace function public.register_push_subscription(
  p_endpoint text,
  p_p256dh_key text,
  p_auth_key text,
  p_user_agent text default null,
  p_device_label text default null
) returns public.push_subscriptions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid;
  v_sub public.push_subscriptions;
begin
  v_uid := auth.uid();
  if v_uid is null then raise exception 'not authenticated'; end if;

  insert into public.push_subscriptions(
    user_id, endpoint, p256dh_key, auth_key, user_agent, device_label
  ) values (
    v_uid, p_endpoint, p_p256dh_key, p_auth_key, p_user_agent, p_device_label
  )
  on conflict (user_id, endpoint) do update
    set p256dh_key = excluded.p256dh_key,
        auth_key = excluded.auth_key,
        is_active = true,
        last_used_at = now(),
        updated_at = now()
  returning * into v_sub;

  return v_sub;
end;
$$;

grant execute on function public.register_push_subscription(text, text, text, text, text) to authenticated;

-- 管理者招待発行
create or replace function public.create_admin_invitation(
  p_email text,
  p_note text default null
) returns public.admin_invitations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_token text;
  v_inv public.admin_invitations;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;

  v_token := encode(gen_random_bytes(32), 'hex');

  insert into public.admin_invitations(email, token, invited_by, note)
    values (p_email, v_token, auth.uid(), p_note)
    returning * into v_inv;

  return v_inv;
end;
$$;

-- 招待承認
create or replace function public.accept_admin_invitation(p_token text)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.admin_invitations;
  v_uid uuid;
  v_profile public.profiles;
begin
  v_uid := auth.uid();
  if v_uid is null then raise exception 'not authenticated'; end if;

  select * into v_inv from public.admin_invitations
    where token = p_token
      and used_at is null and revoked_at is null
      and expires_at > now();

  if v_inv.id is null then
    raise exception 'invalid or expired invitation token';
  end if;

  select * into v_profile from public.profiles where id = v_uid;
  if v_profile.email <> v_inv.email then
    raise exception 'this invitation is for a different email address';
  end if;

  update public.profiles set role = 'admin', updated_at = now() where id = v_uid
    returning * into v_profile;

  update public.admin_invitations set used_at = now() where id = v_inv.id;

  return v_profile;
end;
$$;

grant execute on function public.accept_admin_invitation(text) to authenticated;

-- 招待取消
create or replace function public.revoke_admin_invitation(p_invitation_id uuid)
returns public.admin_invitations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.admin_invitations;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;

  update public.admin_invitations
    set revoked_at = now()
    where id = p_invitation_id and used_at is null and revoked_at is null
    returning * into v_inv;

  if v_inv.id is null then
    raise exception 'invitation not found or already used/revoked';
  end if;
  return v_inv;
end;
$$;

-- 管理者権限剥奪
create or replace function public.demote_admin(p_target_user_id uuid)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles;
  v_admin_count integer;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if p_target_user_id = auth.uid() then raise exception 'cannot demote yourself'; end if;

  select count(*) into v_admin_count from public.profiles
    where role = 'admin' and mfa_enrolled_at is not null;
  if v_admin_count <= 1 then
    raise exception 'cannot demote the last admin';
  end if;

  update public.profiles
    set role = 'member', mfa_enrolled_at = null, updated_at = now()
    where id = p_target_user_id and role = 'admin'
    returning * into v_profile;

  if v_profile.id is null then
    raise exception 'target user is not an admin';
  end if;
  return v_profile;
end;
$$;

-- MFA 設定完了記録
create or replace function public.mark_mfa_enrolled()
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid;
  v_profile public.profiles;
begin
  v_uid := auth.uid();
  if v_uid is null then raise exception 'not authenticated'; end if;

  update public.profiles
    set mfa_enrolled_at = now(), updated_at = now()
    where id = v_uid and role = 'admin'
    returning * into v_profile;

  if v_profile.id is null then
    raise exception 'user is not an admin';
  end if;
  return v_profile;
end;
$$;

grant execute on function public.mark_mfa_enrolled() to authenticated;

-- イベントリマインダー送信（pg_cron から呼ぶ）
create or replace function public.send_event_reminders()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event record;
  v_applicant record;
begin
  for v_event in
    select id, title from public.events
    where is_published = true
      and event_date::date = current_date + 1
  loop
    for v_applicant in
      select user_id from public.event_applications
      where event_id = v_event.id and status = 'applied'
    loop
      perform public.enqueue_notification(
        v_applicant.user_id,
        'event',
        '明日のイベントのリマインダー',
        v_event.title || ' が明日開催されます',
        '/member/events/' || v_event.id,
        'event',
        v_event.id
      );
    end loop;
  end loop;
end;
$$;
