import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils/format';

export default async function AdminMemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin();
  const supabase = await createClient();

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', id).single();
  if (!profile) notFound();

  const [
    { data: referrer },
    { data: referredMembers },
    { data: allMembers },
  ] = await Promise.all([
    profile.referred_by_user_id
      ? supabase.from('profiles').select('id, name, member_no').eq('id', profile.referred_by_user_id).single()
      : Promise.resolve({ data: null }),
    supabase.from('profiles').select('id, name, member_no, member_type').eq('referred_by_user_id', id).order('member_no', { nullsFirst: false }),
    supabase.from('profiles').select('id, name, member_no').eq('status', 'approved').neq('id', id).order('member_no', { nullsFirst: false }),
  ]);

  // Server Actions

  async function approve() {
    'use server';
    const sb = await (await import('@/lib/supabase/server')).createClient();
    await sb.from('profiles').update({ status: 'approved', updated_at: new Date().toISOString() }).eq('id', id);
    const { redirect } = await import('next/navigation');
    redirect(`/admin/members/${id}`);
  }

  async function suspend() {
    'use server';
    const sb = await (await import('@/lib/supabase/server')).createClient();
    await sb.from('profiles').update({ status: 'suspended', updated_at: new Date().toISOString() }).eq('id', id);
    const { redirect } = await import('next/navigation');
    redirect(`/admin/members/${id}`);
  }

  async function updateProfile(formData: FormData) {
    'use server';
    const sb = await (await import('@/lib/supabase/server')).createClient();
    const memberNo = (formData.get('member_no') as string).trim() || null;
    const memberType = formData.get('member_type') as 'free' | 'paid';
    const referredBy = (formData.get('referred_by_user_id') as string) || null;
    await sb.from('profiles').update({
      member_no: memberNo,
      member_type: memberType,
      referred_by_user_id: referredBy,
      updated_at: new Date().toISOString(),
    }).eq('id', id);
    const { redirect } = await import('next/navigation');
    redirect(`/admin/members/${id}`);
  }

  const statusLabels: Record<string, string> = {
    pending: '申請中', approved: '承認済', suspended: '停止中', withdrawn: '退会済',
  };

  const memberTypeLabel = (profile as unknown as { member_type?: string }).member_type === 'paid' ? '有料会員' : '無料会員';
  const memberNo = (profile as unknown as { member_no?: string | null }).member_no;
  const referredByUserId = (profile as unknown as { referred_by_user_id?: string | null }).referred_by_user_id;

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <Link href="/admin/members" className="text-sm text-zinc-400 hover:text-zinc-700">← 会員一覧</Link>
      <h1 className="text-2xl font-bold text-zinc-900">{profile.name}</h1>

      {/* 基本情報 */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {[
          ['会員No.',   memberNo ?? '未設定'],
          ['会員番号',   profile.member_number ?? '未発行'],
          ['会員種別',   memberTypeLabel],
          ['メール',    profile.email],
          ['電話番号',   profile.phone ?? '-'],
          ['ロール',    profile.role],
          ['ステータス', statusLabels[profile.status] ?? profile.status],
          ['登録日',    formatDate(profile.created_at)],
        ].map(([label, value]) => (
          <div key={label} className="flex items-center gap-4 px-5 py-4 border-b border-zinc-50 last:border-0">
            <span className="text-xs text-zinc-400 w-28 shrink-0">{label}</span>
            <span className="text-sm text-zinc-800">{value}</span>
          </div>
        ))}
      </div>

      {/* ステータス変更 */}
      <div className="flex gap-3">
        {profile.status === 'pending' && (
          <form action={approve}>
            <button type="submit" className="h-10 px-5 bg-[#085041] text-white rounded-lg text-sm font-medium hover:bg-[#064032]">
              承認する
            </button>
          </form>
        )}
        {profile.status === 'approved' && (
          <form action={suspend}>
            <button type="submit" className="h-10 px-5 bg-[#FCEBEB] text-[#791F1F] rounded-lg text-sm font-medium hover:bg-red-100">
              停止する
            </button>
          </form>
        )}
      </div>

      {/* 編集フォーム */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="font-semibold text-zinc-700 mb-4">会員情報の編集</h2>
        <form action={updateProfile} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs text-zinc-500">会員No.（例: YOT-0001）</span>
            <input
              type="text"
              name="member_no"
              defaultValue={memberNo ?? ''}
              placeholder="YOT-0001"
              className="border border-zinc-200 rounded-lg px-3 h-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#085041]"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs text-zinc-500">会員種別</span>
            <select
              name="member_type"
              defaultValue={(profile as unknown as { member_type?: string }).member_type ?? 'free'}
              className="border border-zinc-200 rounded-lg px-3 h-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#085041]"
            >
              <option value="free">無料会員</option>
              <option value="paid">有料会員</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs text-zinc-500">紹介者</span>
            <select
              name="referred_by_user_id"
              defaultValue={referredByUserId ?? ''}
              className="border border-zinc-200 rounded-lg px-3 h-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#085041]"
            >
              <option value="">なし</option>
              {(allMembers ?? []).map(m => (
                <option key={m.id} value={m.id}>
                  {m.member_no ? `${m.member_no} ` : ''}{m.name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="self-start h-10 px-5 bg-[#085041] text-white rounded-lg text-sm font-medium hover:bg-[#064032]"
          >
            保存する
          </button>
        </form>
      </div>

      {/* 紹介者 */}
      {referrer && (
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="font-semibold text-zinc-700 mb-3">紹介者</h2>
          <Link
            href={`/admin/members/${referrer.id}`}
            className="flex items-center gap-3 hover:text-[#085041] transition-colors"
          >
            <span className="text-sm font-medium text-zinc-800">{referrer.name}</span>
            {referrer.member_no && (
              <span className="text-xs text-zinc-400">{referrer.member_no}</span>
            )}
          </Link>
        </div>
      )}

      {/* 紹介した会員 */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="font-semibold text-zinc-700 mb-3">
          紹介した会員
          <span className="ml-2 text-sm font-normal text-zinc-400">{(referredMembers ?? []).length}名</span>
        </h2>
        {(referredMembers ?? []).length === 0 ? (
          <p className="text-sm text-zinc-400">紹介した会員はいません</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {(referredMembers as unknown as Array<{ id: string; name: string; member_no: string | null; member_type: string }>).map(m => (
              <li key={m.id}>
                <Link
                  href={`/admin/members/${m.id}`}
                  className="flex items-center gap-3 hover:text-[#085041] transition-colors"
                >
                  <span className="text-sm font-medium text-zinc-800">{m.name}</span>
                  {m.member_no && <span className="text-xs text-zinc-400">{m.member_no}</span>}
                  <span className={`text-xs rounded px-1.5 py-0.5 ${m.member_type === 'paid' ? 'bg-[#E1F5EE] text-[#085041]' : 'bg-zinc-100 text-zinc-500'}`}>
                    {m.member_type === 'paid' ? '有料' : '無料'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
