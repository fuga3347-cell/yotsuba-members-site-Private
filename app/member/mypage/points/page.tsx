import { requireApprovedMember } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatPoints, formatDate } from '@/lib/utils/format';

export default async function PointsPage() {
  const { user } = await requireApprovedMember();
  const supabase = await createClient();

  const [{ data: balance }, { data: txs }] = await Promise.all([
    supabase.from('user_point_balances').select('*').eq('user_id', user.id).maybeSingle(),
    supabase.from('yotsuba_point_transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('occurred_at', { ascending: false }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold text-zinc-900">四つ葉ポイント</h1>

      <div className="bg-white rounded-2xl p-6 shadow-sm text-center">
        <p className="text-xs text-zinc-400 mb-1">現在のポイント</p>
        <p className="text-4xl font-bold text-zinc-900 tabular-nums">
          {(balance?.current_points ?? 0).toLocaleString('ja-JP')}
          <span className="text-lg ml-1 text-zinc-500">pt</span>
        </p>
        <div className="flex justify-center gap-8 mt-4 text-sm text-zinc-500">
          <div>
            <p className="text-xs text-zinc-400">累計獲得</p>
            <p className="tabular-nums">{formatPoints(balance?.total_earned_points ?? 0)}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">累計使用</p>
            <p className="tabular-nums">{formatPoints(balance?.total_used_points ?? 0)}</p>
          </div>
        </div>
      </div>

      <section>
        <h2 className="font-semibold text-zinc-700 mb-3">ポイント履歴</h2>
        {txs && txs.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {txs.map(tx => (
              <li key={tx.id} className="bg-white rounded-xl px-4 py-3 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-800">{tx.title}</p>
                  <p className="text-xs text-zinc-400">{formatDate(tx.occurred_at)}</p>
                </div>
                <div className="text-right">
                  <p className={`font-bold tabular-nums ${
                    tx.type === 'earn' || tx.type === 'adjust' ? 'text-[#085041]' : 'text-[#791F1F]'
                  }`}>
                    {tx.type === 'earn' || tx.type === 'adjust' ? '+' : '-'}
                    {tx.points.toLocaleString('ja-JP')} pt
                  </p>
                  <p className="text-xs text-zinc-400 tabular-nums">{tx.balance_after.toLocaleString('ja-JP')} pt</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-zinc-400 bg-white rounded-2xl p-5 text-center">
            ポイント履歴はありません
          </p>
        )}
      </section>
    </div>
  );
}
