import { requireApprovedMember } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils/format';

export default async function ProfilePage() {
  const { user } = await requireApprovedMember();
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const fields = [
    { label: 'お名前', value: profile?.name },
    { label: 'メールアドレス', value: profile?.email },
    { label: '電話番号', value: profile?.phone ?? '未設定' },
    { label: '会員番号', value: profile?.member_number ?? '未発行' },
    { label: '生年月日', value: profile?.birth_date ? formatDate(profile.birth_date) : '未設定' },
    { label: '登録日', value: profile?.created_at ? formatDate(profile.created_at) : '-' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold text-zinc-900">会員情報</h1>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {fields.map((f, i) => (
          <div
            key={f.label}
            className={`flex items-center gap-4 px-5 py-4 ${i < fields.length - 1 ? 'border-b border-zinc-50' : ''}`}
          >
            <span className="text-xs text-zinc-400 w-28 shrink-0">{f.label}</span>
            <span className="text-sm text-zinc-800">{f.value ?? '-'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
