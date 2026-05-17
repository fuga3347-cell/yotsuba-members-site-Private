import Link from 'next/link';
import { requireApprovedMember } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatYen, formatDate } from '@/lib/utils/format';

export default async function DividendsPage() {
  const { user } = await requireApprovedMember();
  const supabase = await createClient();

  const [
    { data: summary },
    { data: batches },
    { data: records },
  ] = await Promise.all([
    supabase.from('v_user_dividend_summary')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle(),
    supabase.from('transfer_batches')
      .select('*, transfer_batch_items(amount, dividend_records(period_start, period_end, projects(name)))')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase.from('dividend_records')
      .select('*, projects(name, code)')
      .eq('user_id', user.id)
      .order('period_end', { ascending: false }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold text-zinc-900">配当・振込確認</h1>

      {/* サマリーカード */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-zinc-400 mb-1">振込済合計</p>
          <p className="text-lg font-bold text-zinc-900 tabular-nums">
            {formatYen(summary?.total_paid_amount ?? 0)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-zinc-400 mb-1">未払い合計</p>
          <p className="text-lg font-bold text-[#854F0B] tabular-nums">
            {formatYen(summary?.total_unpaid_amount ?? 0)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-zinc-400 mb-1">参加案件数</p>
          <p className="text-lg font-bold text-zinc-900">{summary?.project_count ?? 0}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-zinc-400 mb-1">振込件数</p>
          <p className="text-lg font-bold text-zinc-900">{batches?.length ?? 0}</p>
        </div>
      </div>

      {/* 振込確認一覧 */}
      <section>
        <h2 className="font-semibold text-zinc-700 mb-3">振込履歴</h2>
        {batches && batches.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {batches.map(batch => (
              <li key={batch.id} className="bg-white rounded-2xl p-5 shadow-sm">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-xs text-zinc-400">{batch.transfer_number}</p>
                    <p className="text-lg font-bold text-zinc-900 tabular-nums">
                      {formatYen(batch.total_amount)}
                    </p>
                  </div>
                  <TransferStatusBadge status={batch.status} />
                </div>
                {batch.scheduled_transfer_date && (
                  <p className="text-xs text-zinc-500 mb-3">
                    振込予定日: {formatDate(batch.scheduled_transfer_date)}
                  </p>
                )}
                {batch.transferred_at && (
                  <p className="text-xs text-zinc-500 mb-3">
                    振込日: {formatDate(batch.transferred_at)}
                  </p>
                )}
                <div className="flex gap-2 mt-3">
                  <Link
                    href={`/member/mypage/dividends/${batch.id}`}
                    className="text-xs text-[#085041] hover:underline"
                  >
                    明細を見る
                  </Link>
                  {batch.status === 'transferred' && batch.confirmation_status === 'unconfirmed' && (
                    <ConfirmButton batchId={batch.id} />
                  )}
                  {batch.confirmation_status === 'confirmed' && (
                    <span className="text-xs text-zinc-400">確認済</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-zinc-400 bg-white rounded-2xl p-5 text-center">
            振込履歴はありません
          </p>
        )}
      </section>

      {/* 案件別配当明細 */}
      <section>
        <h2 className="font-semibold text-zinc-700 mb-3">配当明細</h2>
        {records && records.length > 0 ? (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-zinc-50">
                <tr>
                  <th className="text-left px-4 py-3 text-xs text-zinc-500 font-medium">案件</th>
                  <th className="text-left px-4 py-3 text-xs text-zinc-500 font-medium">期間</th>
                  <th className="text-right px-4 py-3 text-xs text-zinc-500 font-medium">金額</th>
                  <th className="text-left px-4 py-3 text-xs text-zinc-500 font-medium">状態</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {records.map(r => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 text-zinc-700">
                      {(r.projects as { name: string } | null)?.name ?? '-'}
                      {r.is_adjustment && (
                        <span className="ml-1 text-xs text-[#3C3489] bg-[#EEEDFE] rounded px-1">調整</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-500 text-xs">
                      {formatDate(r.period_start)} 〜 {formatDate(r.period_end)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium text-zinc-900">
                      {formatYen(r.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <DividendStatusBadge status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-zinc-400 bg-white rounded-2xl p-5 text-center">
            配当明細はありません
          </p>
        )}
      </section>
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

function DividendStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    pending:   { label: '未定',   className: 'bg-zinc-100 text-zinc-500' },
    scheduled: { label: '予定',   className: 'bg-[#FAEEDA] text-[#854F0B]' },
    paid:      { label: '支払済', className: 'bg-[#E1F5EE] text-[#085041]' },
    cancelled: { label: 'キャンセル', className: 'bg-[#FCEBEB] text-[#791F1F]' },
  };
  const { label, className } = map[status] ?? { label: status, className: 'bg-zinc-100 text-zinc-500' };
  return <span className={`text-xs rounded px-1.5 py-0.5 ${className}`}>{label}</span>;
}

function ConfirmButton({ batchId }: { batchId: string }) {
  async function confirm() {
    'use server';
    const { createClient: createServerClient } = await import('@/lib/supabase/server');
    const supabase = await createServerClient();
    await supabase.rpc('confirm_transfer_by_member', { p_batch_id: batchId });
  }

  return (
    <form action={confirm}>
      <button
        type="submit"
        className="text-xs bg-[#085041] text-white rounded px-3 py-1 hover:bg-[#064032] transition-colors"
      >
        確認しました
      </button>
    </form>
  );
}
