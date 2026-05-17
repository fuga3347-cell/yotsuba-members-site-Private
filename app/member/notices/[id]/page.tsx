import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireApprovedMember } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils/format';

export default async function NoticeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireApprovedMember();
  const supabase = await createClient();

  const { data: notice } = await supabase
    .from('notices')
    .select('*')
    .eq('id', id)
    .eq('is_published', true)
    .single();

  if (!notice) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Link href="/member/notices" className="text-sm text-zinc-400 hover:text-zinc-700">
        ← お知らせ一覧
      </Link>
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <p className="text-xs text-zinc-400 mb-1">{notice.category}</p>
        <h1 className="text-xl font-bold text-zinc-900 mb-2">{notice.title}</h1>
        {notice.published_at && (
          <p className="text-xs text-zinc-400 mb-4">{formatDate(notice.published_at)}</p>
        )}
        <div className="prose prose-sm max-w-none text-zinc-700 whitespace-pre-wrap">
          {notice.body}
        </div>
      </div>
    </div>
  );
}
