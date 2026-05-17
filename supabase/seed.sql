-- テスト用シードデータ（ローカル開発用）

-- auth.users へのテストユーザー挿入（ローカル DB のみ）
insert into auth.users (id, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data, aud, role)
values
  ('00000000-0000-0000-0000-000000000001', 'member-a@test.example', now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000002', 'member-b@test.example', now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000003', 'pending@test.example',  now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', 'authenticated', 'authenticated')
on conflict (id) do nothing;

-- テスト用 admin（1 人目は scripts/create-first-admin.ts で作成）
-- テスト用 member A
insert into public.profiles (id, email, name, member_number, role, status)
values
  ('00000000-0000-0000-0000-000000000001', 'member-a@test.example', 'テスト会員A', 'M-0001', 'member', 'approved'),
  ('00000000-0000-0000-0000-000000000002', 'member-b@test.example', 'テスト会員B', 'M-0002', 'member', 'approved'),
  ('00000000-0000-0000-0000-000000000003', 'pending@test.example', '申請中会員', null, 'member', 'pending');

-- テスト用権利マスタ
insert into public.rights (id, name, description)
values
  ('10000000-0000-0000-0000-000000000001', 'テスト権利A', 'テスト用の権利マスタA'),
  ('10000000-0000-0000-0000-000000000002', 'テスト権利B', 'テスト用の権利マスタB');

-- テスト用案件
insert into public.projects (id, code, name, status)
values
  ('20000000-0000-0000-0000-000000000001', 'PROJ-001', 'テスト案件A', 'active'),
  ('20000000-0000-0000-0000-000000000002', 'PROJ-002', 'テスト案件B', 'active');
