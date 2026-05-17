import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { periodId } = body;

  if (!periodId) {
    return NextResponse.json({ error: 'periodId is required' }, { status: 400 });
  }

  const { data, error } = await supabase.rpc('generate_dividend_records_for_period', {
    p_period_id: periodId,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}
