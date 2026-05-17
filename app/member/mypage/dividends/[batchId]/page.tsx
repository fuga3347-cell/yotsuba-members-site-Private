import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireApprovedMember } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatYen, formatDate } from '@/lib/utils/format';

type DividendRecord = {
  id: string;
  period_start: string;
  period_end: string;
  amount: number;
  is_adjustment: boolean;
  projects: { name: string } | null;
};

type BatchItem = {
  id: string;
  amount: number;
  dividend_records: DividendRecord | null;
};

export default async function TransferDetailPage({ params }: { params: Promise<{ batchId: string }> }) {
  const { batchId } = await params;
  const { user } = await requireApprovedMember();
  const supabase = await createClient();

  const { data: batch } = await supabase
    .from('transfer_batches')
    .select(`
      *,
      transfer_batch_items(
        id, amount,
        dividend_records(
          id, period_start, period_end, amount, is_adjustment, note,
          projects(name, code)
        )
      )
    `)
    .eq('id', batchId)
    .eq('user_id', user.id)
    .single();

  if (!batch) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Link href="/member/mypage/dividends" className="text-sm text-zinc-400 hover:text-zinc-700">
        ← 配当・振込一覧
      </Link>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <p className="text-xs text-zinc-400 mb-1">{batch.transfer_number}</p>
        <p className="text-3xl font-bold text-zinc-900 tabular-nums mb-4">
          {formatYen(batch.total_amount)}
        </p>
        <div className="flex flex-col gap-2 text-sm">
          {batch.scheduled_transfer_date && (
            <Row label="振込予定日" value={formatDate(batch.scheduled_transfer_date)} />
          )}
          {batch.transferred_at && (
            <Row label="振込日" value={formatDate(batch.transferred_at)} />
          )}
          {batch.confirmed_at && (
            <Row label="確認日" value={formatDate(batch.confirmed_at)} />
          )}
        </div>
      </div>

      <section>
        <h2 className="font-semibold text-zinc-700 mb-3">明細内訳</h2>
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50">
              <tr>
                <th className="text-left px-4 py-3 text-xs text-zinc-500 font-medium">案件</th>
                <th className="text-left px-4 py-3 text-xs text-zinc-500 font-medium">期間</th>
                <th className="text-right px-4 py-3 text-xs text-zinc-500 font-medium">金額</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {(batch.transfer_batch_items as BatchItem[] | undefined)?.map(item => {
                const dr = item.dividend_records;
                return (
                  <tr key={item.id}>
                    <td className="px-4 py-3 text-zinc-700">
                      {dr?.projects?.name ?? '-'}
                      {dr?.is_adjustment && (
                        <span className="ml-1 text-xs text-[#3C3489] bg-[#EEEDFE] rounded px-1">調整</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-500 text-xs">
                      {dr ? `${formatDate(dr.period_start)} 〜 ${formatDate(dr.period_end)}` : '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums text-zinc-900">
                      {formatYen(item.amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {batch.pdf_file_path && (
        <Link
          href={`/api/member/transfers/${batch.id}/signed-url`}
          className="inline-flex h-11 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 font-medium hover:bg-zinc-200 transition-colors text-sm px-6"
        >
          振込明細書 PDF をダウンロード
        </Link>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="text-zinc-400 w-24">{label}</span>
      <span className="text-zinc-800">{value}</span>
    </div>
  );
}
