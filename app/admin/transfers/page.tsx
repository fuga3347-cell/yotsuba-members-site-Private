import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatYen, formatDate } from '@/lib/utils/format';

export default async function AdminTransfersPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [
    { count: scheduledCount },
    { count: transferredCount },
    { count: unconfirmedCount },
    { data: batches },
  ] = await Promise.all([
    supabase.from('transfer_batches').select('*', { count: 'exact', head: true }).eq('status', 'scheduled'),
    supabase.from('transfer_batches').select('*', { count: 'exact', head: true }).eq('status', 'transferred'),
    supabase.from('transfer_batches').select('*', { count: 'exact', head: true })
      .eq('status', 'transferred').eq('confirmation_status', 'unconfirmed'),
    supabase.from('transfer_batches')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  const userIds = [...new Set((batches ?? []).map(b => b.user_id))];
  const { data: profiles } = userIds.length > 0
    ? await supabase.from('profiles').select('id, name, member_number').in('id', userIds)
    : { data: [] };
  const profileMap = Object.fromEntries((profiles ?? []).map(p => [p.id, p]));

  const kpis = [
    { label: '振込予定', value: `${scheduledCount ?? 0} 件` },
    { label: '振込済', value: `${transferredCount ?? 0} 件` },
    { label: '会員未確認', value: `${unconfirmedCount ?? 0} 件`, alert: (unconfirmedCount ?? 0) > 0 },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-zinc-900">振込管理</h1>

      <div className="grid grid-cols-3 gap-4">
        {kpis.map(kpi => (
          <div key={kpi.label} className={`bg-white rounded-2xl p-5 shadow-sm ${kpi.alert ? 'ring-1 ring-[#854F0B]' : ''}`}>
            <p className="text-xs text-zinc-400 mb-1">{kpi.label}</p>
            <p className={`text-2xl font-bold ${kpi.alert ? 'text-[#854F0B]' : 'text-zinc-900'}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50">
            <tr>
              {['振込番号', '会員', '金額', '予定日', '状態', '会員確認', ''].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs text-zinc-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-50">
            {batches?.map(b => {
              const profile = profileMap[b.user_id] ?? null;
              return (
                <tr key={b.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3 font-mono text-xs text-zinc-600">{b.transfer_number}</td>
                  <td className="px-4 py-3 text-zinc-800">{profile?.name}</td>
                  <td className="px-4 py-3 font-medium tabular-nums">{formatYen(b.total_amount)}</td>
                  <td className="px-4 py-3 text-zinc-500">
                    {b.scheduled_transfer_date ? formatDate(b.scheduled_transfer_date) : '-'}
                  </td>
                  <td className="px-4 py-3"><TransferStatusBadge status={b.status} /></td>
                  <td className="px-4 py-3">
                    {b.confirmation_status === 'confirmed'
                      ? <span className="text-xs text-[#085041]">確認済</span>
                      : <span className="text-xs text-zinc-400">未確認</span>
                    }
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/transfers/${b.id}`} className="text-[#085041] hover:underline text-xs">
                      詳細
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TransferStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    scheduled:   { label: '振込予定', className: 'bg-[#FAEEDA] text-[#854F0B]' },
    transferred: { label: '振込済',   className: 'bg-[#E1F5EE] text-[#085041]' },
    failed:      { label: '失敗',     className: 'bg-[#FCEBEB] text-[#791F1F]' },
    cancelled:   { label: 'キャンセル', className: 'bg-zinc-100 text-zinc-500' },
  };
  const { label, className } = map[status] ?? { label: status, className: 'bg-zinc-100 text-zinc-500' };
  return <span className={`text-xs rounded-full px-2.5 py-1 font-medium ${className}`}>{label}</span>;
}
