import Link from 'next/link';
import { requireApprovedMember } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatYen, formatDate } from '@/lib/utils/format';

export default async function MemberDashboard() {
  const { user } = await requireApprovedMember();
  const supabase = await createClient();

  const [
    { data: profile },
    { data: rights },
    { data: certs },
    { data: points },
    { data: dividendSummary },
    { data: nextTransfer },
    { data: notices },
  ] = await Promise.all([
    supabase.from('profiles').select('name, member_number').eq('id', user.id).single(),
    supabase.from('user_rights')
      .select('id, status, rights(name)')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(3),
    supabase.from('right_completion_notices')
      .select('id, title, status, issued_at')
      .eq('user_id', user.id)
      .order('issued_at', { ascending: false })
      .limit(3),
    supabase.from('user_point_balances')
      .select('current_points')
      .eq('user_id', user.id)
      .maybeSingle(),
    supabase.from('v_user_dividend_summary')
      .select('total_paid_amount, total_unpaid_amount, project_count')
      .eq('user_id', user.id)
      .maybeSingle(),
    supabase.from('v_user_next_transfer')
      .select('transfer_number, scheduled_transfer_date, total_amount')
      .eq('user_id', user.id)
      .maybeSingle(),
    supabase.from('notices')
      .select('id, title, published_at')
      .eq('is_published', true)
      .order('published_at', { ascending: false })
      .limit(3),
  ]);

  const profileData = profile as { name: string; member_number: string | null } | null;
  const dividendData = dividendSummary as { total_paid_amount: number; total_unpaid_amount: number; project_count: number } | null;
  const nextTransferData = nextTransfer as { transfer_number: string; scheduled_transfer_date: string | null; total_amount: number } | null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-zinc-500 text-sm">こんにちは</p>
        <h1 className="text-xl font-bold text-zinc-900">
          {profileData?.name ?? 'ゲスト'} 様
          {profileData?.member_number && (
            <span className="text-sm font-normal text-zinc-400 ml-2">
              {profileData.member_number}
            </span>
          )}
        </h1>
      </div>

      <div className="grid gap-4">
        {/* 四つ葉ポイント */}
        <Link href="/member/mypage/points" className="bg-white rounded-2xl p-5 shadow-sm hover:shadow transition-shadow">
          <p className="text-xs text-zinc-400 mb-1">四つ葉ポイント</p>
          <p className="text-2xl font-bold text-zinc-900 tabular-nums">
            {((points as { current_points: number } | null)?.current_points ?? 0).toLocaleString('ja-JP')} pt
          </p>
        </Link>

        {/* 配当・振込 */}
        <Link href="/member/mypage/dividends" className="bg-white rounded-2xl p-5 shadow-sm hover:shadow transition-shadow">
          <p className="text-xs text-zinc-400 mb-1">配当金</p>
          <div className="flex gap-4">
            <div>
              <p className="text-xs text-zinc-400">振込済</p>
              <p className="text-lg font-bold text-zinc-900 tabular-nums">
                {formatYen(dividendData?.total_paid_amount ?? 0)}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-400">未払い</p>
              <p className="text-lg font-bold text-[#854F0B] tabular-nums">
                {formatYen(dividendData?.total_unpaid_amount ?? 0)}
              </p>
            </div>
          </div>
          {nextTransferData && (
            <p className="mt-2 text-xs text-zinc-500">
              次回振込予定: {nextTransferData.scheduled_transfer_date
                ? formatDate(nextTransferData.scheduled_transfer_date)
                : '未定'}
              {' '}({formatYen(nextTransferData.total_amount)})
            </p>
          )}
        </Link>

        {/* 権利取得 */}
        <Link href="/member/mypage/rights" className="bg-white rounded-2xl p-5 shadow-sm hover:shadow transition-shadow">
          <p className="text-xs text-zinc-400 mb-2">権利取得状況</p>
          {rights && rights.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {(rights as unknown as Array<{ id: string; status: string; rights: { name: string } | null }>).map(r => (
                <li key={r.id} className="flex items-center gap-2 text-sm">
                  <span className="text-zinc-700">{r.rights?.name}</span>
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-400">権利はありません</p>
          )}
        </Link>

        {/* 完了通知書 */}
        <Link href="/member/mypage/certificates" className="bg-white rounded-2xl p-5 shadow-sm hover:shadow transition-shadow">
          <p className="text-xs text-zinc-400 mb-2">完了通知書</p>
          {certs && certs.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {(certs as unknown as Array<{ id: string; title: string; status: string }>).map(c => (
                <li key={c.id} className="flex items-center gap-2 text-sm">
                  <span className="text-zinc-700 truncate">{c.title}</span>
                  {c.status === 'unconfirmed' && (
                    <span className="shrink-0 text-xs bg-[#FAEEDA] text-[#854F0B] rounded px-1.5 py-0.5">未確認</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-400">通知書はありません</p>
          )}
        </Link>
      </div>

      {/* お知らせ */}
      {notices && notices.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-zinc-700">お知らせ</h2>
            <Link href="/member/notices" className="text-xs text-[#085041] hover:underline">すべて見る</Link>
          </div>
          <ul className="flex flex-col gap-2">
            {(notices as unknown as Array<{ id: string; title: string; published_at: string | null }>).map(n => (
              <li key={n.id}>
                <Link
                  href={`/member/notices/${n.id}`}
                  className="flex items-center justify-between bg-white rounded-xl px-4 py-3 shadow-sm hover:shadow transition-shadow"
                >
                  <span className="text-sm text-zinc-800 truncate">{n.title}</span>
                  <span className="text-xs text-zinc-400 shrink-0 ml-2">
                    {n.published_at ? formatDate(n.published_at) : ''}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    acquired:     { label: '取得済',   className: 'bg-[#E1F5EE] text-[#085041]' },
    completed:    { label: '完了',     className: 'bg-[#E1F5EE] text-[#085041]' },
    applying:     { label: '申請中',   className: 'bg-[#FAEEDA] text-[#854F0B]' },
    not_acquired: { label: '未取得',   className: 'bg-zinc-100 text-zinc-500' },
    suspended:    { label: '停止中',   className: 'bg-[#FCEBEB] text-[#791F1F]' },
    expired:      { label: '期限切れ', className: 'bg-zinc-100 text-zinc-400' },
  };
  const { label, className } = map[status] ?? { label: status, className: 'bg-zinc-100 text-zinc-500' };
  return <span className={`text-xs rounded px-1.5 py-0.5 ${className}`}>{label}</span>;
}
