#!/usr/bin/env tsx
/**
 * 1 人目の管理者を作成する CLI スクリプト
 * 使い方:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
 *     npx tsx scripts/create-first-admin.ts admin@example.com SecurePassword123!
 */

import { createClient } from '@supabase/supabase-js';

const [, , email, password] = process.argv;

if (!email || !password) {
  console.error('Usage: create-first-admin.ts <email> <password>');
  process.exit(1);
}

const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required');
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (authError || !authData.user) {
    console.error('Failed to create auth user:', authError?.message);
    process.exit(1);
  }

  const userId = authData.user.id;

  const { error: profileError } = await supabase.from('profiles').insert({
    id: userId,
    email,
    name: 'システム管理者',
    role: 'admin',
    status: 'approved',
  });

  if (profileError) {
    console.error('Failed to create profile:', profileError.message);
    await supabase.auth.admin.deleteUser(userId);
    process.exit(1);
  }

  console.log(`✓ Admin created: ${email} (${userId})`);
  console.log('  Next: Login and visit /admin/setup-mfa to configure 2FA');
}

main();
