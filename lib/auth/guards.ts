import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function requireApprovedMember() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('status, role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.status !== 'approved') {
    redirect('/login?error=not_approved');
  }

  return { user, profile };
}

export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('status, role, mfa_enrolled_at')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin' || profile.status !== 'approved') {
    redirect('/member');
  }

  if (!profile.mfa_enrolled_at) {
    redirect('/admin/setup-mfa');
  }

  return { user, profile };
}
