import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils/format';

export default async function AdminMembersPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data: members } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-zinc-900">会員管理</h1>
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50">
            <tr>
              {['会員番号', '氏名', 'メール', 'ステータス', 'ロール', '登録日', ''].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs text-zinc-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-50">
            {members?.map(m => (
              <tr key={m.id} className="hover:bg-zinc-50">
                <td className="px-4 py-3 text-zinc-400">{m.member_number ?? '-'}</td>
                <td className="px-4 py-3 font-medium text-zinc-800">{m.name}</td>
                <td className="px-4 py-3 text-zinc-500">{m.email}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={m.status} />
                </td>
                <td className="px-4 py-3 text-zinc-500">{m.role}</td>
                <td className="px-4 py-3 text-zinc-400">{formatDate(m.created_at)}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/members/${m.id}`} className="text-[#085041] hover:underline text-xs">
                    詳細
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending:   'bg-[#FAEEDA] text-[#854F0B]',
    approved:  'bg-[#E1F5EE] text-[#085041]',
    suspended: 'bg-[#FCEBEB] text-[#791F1F]',
    withdrawn: 'bg-zinc-100 text-zinc-400',
  };
  const labels: Record<string, string> = {
    pending: '申請中', approved: '承認済', suspended: '停止', withdrawn: '退会',
  };
  return (
    <span className={`text-xs rounded-full px-2.5 py-1 font-medium ${map[status] ?? 'bg-zinc-100 text-zinc-500'}`}>
      {labels[status] ?? status}
    </span>
  );
}
