-- ヘルパー関数

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and mfa_enrolled_at is not null
  );
$$;

create or replace function public.is_admin_pending_mfa()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and mfa_enrolled_at is null
  );
$$;

create or replace function public.is_approved_member()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'approved'
  );
$$;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_admin_pending_mfa() to authenticated;
grant execute on function public.is_approved_member() to authenticated;

-- transfer_batches.total_amount 自動再計算
create or replace function public.recalc_transfer_batch_total()
returns trigger
language plpgsql
as $$
declare
  v_batch_id uuid;
begin
  v_batch_id := coalesce(new.transfer_batch_id, old.transfer_batch_id);
  update public.transfer_batches t
    set total_amount = coalesce((
      select sum(amount)::int
      from public.transfer_batch_items
      where transfer_batch_id = v_batch_id
    ), 0),
    updated_at = now()
  where t.id = v_batch_id;
  return null;
end;
$$;

create trigger tbi_recalc_total_aiud
  after insert or update or delete on public.transfer_batch_items
  for each row execute function public.recalc_transfer_batch_total();

-- transfer_batch_items の user 整合性チェック
create or replace function public.check_tbi_user_match()
returns trigger
language plpgsql
as $$
declare
  v_batch_user uuid;
  v_dr_user uuid;
  v_dr_status dividend_status;
  v_dr_amount integer;
begin
  select user_id into v_batch_user from public.transfer_batches where id = new.transfer_batch_id;
  select user_id, status, amount
    into v_dr_user, v_dr_status, v_dr_amount
    from public.dividend_records where id = new.dividend_record_id;

  if v_batch_user is null or v_dr_user is null then
    raise exception 'invalid batch or dividend record';
  end if;
  if v_batch_user <> v_dr_user then
    raise exception 'user mismatch: batch user=% vs dividend user=%', v_batch_user, v_dr_user;
  end if;
  if v_dr_status = 'cancelled' then
    raise exception 'cancelled dividend cannot be included in transfer batch';
  end if;
  if new.amount <> v_dr_amount then
    raise exception 'transfer_batch_item.amount (%) must equal dividend_record.amount (%)', new.amount, v_dr_amount;
  end if;
  return new;
end;
$$;

create trigger tbi_check_user_match_biu
  before insert or update on public.transfer_batch_items
  for each row execute function public.check_tbi_user_match();

-- paid 配当明細の編集禁止
create or replace function public.protect_paid_dividend()
returns trigger
language plpgsql
as $$
begin
  if old.status = 'paid' then
    if new.amount is distinct from old.amount
       or new.user_id is distinct from old.user_id
       or new.project_id is distinct from old.project_id
       or new.period_start is distinct from old.period_start
       or new.period_end is distinct from old.period_end then
      raise exception 'paid dividend record cannot be modified; create an adjustment record instead';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger dr_protect_paid_bu
  before update on public.dividend_records
  for each row execute function public.protect_paid_dividend();

-- 通知エンキュー用ヘルパー
create or replace function public.enqueue_notification(
  p_user_id uuid,
  p_category notification_category,
  p_title text,
  p_body text,
  p_link_url text default null,
  p_resource_type text default null,
  p_resource_id uuid default null
) returns public.notifications
language plpgsql
security definer
set search_path = public
as $$
declare
  v_notif public.notifications;
begin
  insert into public.notifications(
    user_id, category, title, body, link_url,
    related_resource_type, related_resource_id
  ) values (
    p_user_id, p_category, p_title, p_body, p_link_url,
    p_resource_type, p_resource_id
  ) returning * into v_notif;
  return v_notif;
end;
$$;

-- 振込完了通知トリガ
create or replace function public.notify_transfer_completed()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'transferred' and old.status = 'scheduled' then
    perform public.enqueue_notification(
      new.user_id,
      'transfer',
      '配当金が振込されました',
      '¥' || to_char(new.total_amount, 'FM999,999,999') || ' の配当金が振込されました',
      '/member/mypage/dividends/' || new.id,
      'transfer_batch',
      new.id
    );
  end if;
  return new;
end;
$$;

create trigger transfer_completed_notify
  after update on public.transfer_batches
  for each row execute function public.notify_transfer_completed();

-- 通知書発行通知トリガ
create or replace function public.notify_certificate_issued()
returns trigger
language plpgsql
as $$
begin
  perform public.enqueue_notification(
    new.user_id,
    'certificate',
    '権利の完了通知書が発行されました',
    new.title || ' の完了通知書が発行されました',
    '/member/mypage/certificates/' || new.id,
    'right_completion_notice',
    new.id
  );
  return new;
end;
$$;

create trigger certificate_issued_notify
  after insert on public.right_completion_notices
  for each row execute function public.notify_certificate_issued();

-- ポイント付与通知トリガ
create or replace function public.notify_point_earned()
returns trigger
language plpgsql
as $$
begin
  if new.type = 'earn' then
    perform public.enqueue_notification(
      new.user_id,
      'point',
      'ポイントが付与されました',
      to_char(new.points, 'FM999,999') || ' pt が付与されました',
      '/member/mypage/points',
      'point_transaction',
      new.id
    );
  end if;
  return new;
end;
$$;

create trigger point_earned_notify
  after insert on public.yotsuba_point_transactions
  for each row execute function public.notify_point_earned();

-- お知らせ公開通知トリガ
create or replace function public.notify_notice_published()
returns trigger
language plpgsql
as $$
declare
  v_member record;
begin
  if new.is_published = true and (old.is_published = false or old.is_published is null) then
    for v_member in
      select id from public.profiles where status = 'approved'
    loop
      perform public.enqueue_notification(
        v_member.id,
        'notice',
        '新しいお知らせがあります',
        new.title,
        '/member/notices/' || new.id,
        'notice',
        new.id
      );
    end loop;
  end if;
  return new;
end;
$$;

create trigger notice_published_notify
  after insert or update on public.notices
  for each row execute function public.notify_notice_published();

-- イベント公開通知トリガ
create or replace function public.notify_event_published()
returns trigger
language plpgsql
as $$
declare
  v_member record;
begin
  if new.is_published = true and (old.is_published = false or old.is_published is null) then
    for v_member in
      select id from public.profiles where status = 'approved'
    loop
      perform public.enqueue_notification(
        v_member.id,
        'event',
        '新しいイベントが公開されました',
        new.title,
        '/member/events/' || new.id,
        'event',
        new.id
      );
    end loop;
  end if;
  return new;
end;
$$;

create trigger event_published_notify
  after insert or update on public.events
  for each row execute function public.notify_event_published();
