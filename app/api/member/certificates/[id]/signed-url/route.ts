import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: cert } = await supabase
    .from('right_completion_notices')
    .select('file_path, user_id')
    .eq('id', id)
    .single();

  if (!cert || cert.user_id !== user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const { data: signedUrl, error } = await supabase.storage
    .from('right-completion-notices')
    .createSignedUrl(cert.file_path, 60);

  if (error || !signedUrl) {
    return NextResponse.json({ error: 'Failed to generate URL' }, { status: 500 });
  }

  return NextResponse.redirect(signedUrl.signedUrl);
}
