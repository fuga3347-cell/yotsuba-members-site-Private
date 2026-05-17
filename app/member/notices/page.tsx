import Link from 'next/link';
import { requireApprovedMember } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils/format';

export default async function NoticesPage() {
  await requireApprovedMember();
  const supabase = await createClient();

  const { data: notices } = await supabase
    .from('notices')
    .select('id, title, category, published_at')
    .eq('is_published', true)
    .order('published_at', { ascending: false });

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold text-zinc-900">お知らせ</h1>
      {notices && notices.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {notices.map(n => (
            <li key={n.id}>
              <Link
                href={`/member/notices/${n.id}`}
                className="flex items-center justify-between bg-white rounded-xl px-4 py-4 shadow-sm hover:shadow transition-shadow"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-800">{n.title}</p>
                  <p className="text-xs text-zinc-400 mt-0.5">{n.category}</p>
                </div>
                <span className="text-xs text-zinc-400 shrink-0 ml-4">
                  {n.published_at ? formatDate(n.published_at) : ''}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-zinc-400 bg-white rounded-2xl p-5 text-center">
          お知らせはありません
        </p>
      )}
    </div>
  );
}
