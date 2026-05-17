import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { userId, dividendIds, scheduledTransferDate, note } = body;

  if (!userId || !Array.isArray(dividendIds) || dividendIds.length === 0) {
    return NextResponse.json({ error: 'userId and dividendIds are required' }, { status: 400 });
  }

  const { data, error } = await supabase.rpc('create_transfer_batch', {
    p_user_id: userId,
    p_dividend_ids: dividendIds,
    p_scheduled_transfer_date: scheduledTransferDate ?? null,
    p_note: note ?? null,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}
