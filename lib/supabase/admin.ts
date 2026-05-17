import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/types/database';

// サーバ専用 (Service Role Key)。RLS をバイパスする。
// CLI スクリプトと管理者専用サーバ処理でのみ使用。
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error('Supabase admin credentials are not configured');
  }

  return createClient<Database>(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
