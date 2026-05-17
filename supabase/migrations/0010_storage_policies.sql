-- Storage バケット作成と RLS ポリシー

insert into storage.buckets (id, name, public) values
  ('resources', 'resources', false),
  ('right-completion-notices', 'right-completion-notices', false),
  ('dividend-period-sources', 'dividend-period-sources', false),
  ('transfer-statements', 'transfer-statements', false);

-- 完了通知書
create policy "rcn_storage_read_owner_or_admin"
  on storage.objects for select using (
    bucket_id = 'right-completion-notices'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );
create policy "rcn_storage_write_admin"
  on storage.objects for insert
  with check (bucket_id = 'right-completion-notices' and public.is_admin());
create policy "rcn_storage_update_admin"
  on storage.objects for update
  using (bucket_id = 'right-completion-notices' and public.is_admin());
create policy "rcn_storage_delete_admin"
  on storage.objects for delete
  using (bucket_id = 'right-completion-notices' and public.is_admin());

-- 会員限定資料
create policy "resources_storage_read_member"
  on storage.objects for select
  using (bucket_id = 'resources' and public.is_approved_member());
create policy "resources_storage_write_admin"
  on storage.objects for insert
  with check (bucket_id = 'resources' and public.is_admin());
create policy "resources_storage_update_admin"
  on storage.objects for update
  using (bucket_id = 'resources' and public.is_admin());
create policy "resources_storage_delete_admin"
  on storage.objects for delete
  using (bucket_id = 'resources' and public.is_admin());

-- 配当原資根拠（admin 専用）
create policy "dps_storage_admin_only"
  on storage.objects for all
  using (bucket_id = 'dividend-period-sources' and public.is_admin())
  with check (bucket_id = 'dividend-period-sources' and public.is_admin());

-- 振込明細書
create policy "ts_storage_read_owner_or_admin"
  on storage.objects for select using (
    bucket_id = 'transfer-statements'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );
create policy "ts_storage_write_admin"
  on storage.objects for insert
  with check (bucket_id = 'transfer-statements' and public.is_admin());
create policy "ts_storage_update_admin"
  on storage.objects for update
  using (bucket_id = 'transfer-statements' and public.is_admin());
create policy "ts_storage_delete_admin"
  on storage.objects for delete
  using (bucket_id = 'transfer-statements' and public.is_admin());
