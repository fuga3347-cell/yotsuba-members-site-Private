import { requireAdmin } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatYen } from '@/lib/utils/format';

export default async function AdminDashboard() {
  await requireAdmin();
  const supabase = await createClient();

  const [
    { count: memberCount },
    { count: pendingCount },
    { data: scheduledTransfers },
    { count: unreadNotices },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('status', 'approved').eq('role', 'member'),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('transfer_batches').select('total_amount').eq('status', 'scheduled'),
    supabase.from('right_completion_notices').select('*', { count: 'exact', head: true }).eq('status', 'unconfirmed'),
  ]);

  const scheduledTotal = scheduledTransfers?.reduce((sum, t) => sum + t.total_amount, 0) ?? 0;

  const kpis = [
    { label: '承認済み会員', value: `${memberCount ?? 0} 名` },
    { label: '申請待ち', value: `${pendingCount ?? 0} 名`, alert: (pendingCount ?? 0) > 0 },
    { label: '振込予定合計', value: formatYen(scheduledTotal) },
    { label: '未確認通知書', value: `${unreadNotices ?? 0} 件`, alert: (unreadNotices ?? 0) > 0 },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-zinc-900">管理ダッシュボード</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(kpi => (
          <div
            key={kpi.label}
            className={`bg-white rounded-2xl p-5 shadow-sm ${kpi.alert ? 'ring-1 ring-[#854F0B]' : ''}`}
          >
            <p className="text-xs text-zinc-400 mb-1">{kpi.label}</p>
            <p className={`text-2xl font-bold tabular-nums ${kpi.alert ? 'text-[#854F0B]' : 'text-zinc-900'}`}>
              {kpi.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
