import { requireApprovedMember } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils/format';

const statusLabel: Record<string, string> = {
  not_acquired: '未取得', applying: '申請中', acquired: '取得済',
  completed: '完了', suspended: '停止中', expired: '期限切れ',
};

export default async function RightsPage() {
  const { user } = await requireApprovedMember();
  const supabase = await createClient();

  const { data: userRights } = await supabase
    .from('user_rights')
    .select('*, rights(name, description)')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold text-zinc-900">権利取得確認</h1>

      {userRights && userRights.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {userRights.map(ur => {
            const right = ur.rights as { name: string; description: string | null } | null;
            return (
              <li key={ur.id} className="bg-white rounded-2xl p-5 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-zinc-800">{right?.name}</p>
                    {right?.description && (
                      <p className="text-xs text-zinc-400 mt-0.5">{right.description}</p>
                    )}
                  </div>
                  <span className="text-xs rounded-full px-2.5 py-1 bg-zinc-100 text-zinc-600">
                    {statusLabel[ur.status] ?? ur.status}
                  </span>
                </div>
                {ur.acquired_at && (
                  <p className="text-xs text-zinc-400 mt-2">取得日: {formatDate(ur.acquired_at)}</p>
                )}
                {ur.expires_at && (
                  <p className="text-xs text-zinc-400">有効期限: {formatDate(ur.expires_at)}</p>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-zinc-400 bg-white rounded-2xl p-5 text-center">
          権利情報はありません
        </p>
      )}
    </div>
  );
}
