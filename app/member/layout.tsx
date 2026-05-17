import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  async function signOut() {
    'use server';
    const sb = await createClient();
    await sb.auth.signOut();
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white border-b border-zinc-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/member" className="text-[#085041] font-bold text-lg">四つ葉倶楽部</Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/member/mypage" className="text-zinc-600 hover:text-[#085041]">マイページ</Link>
            <form action={signOut}>
              <button type="submit" className="text-zinc-400 hover:text-zinc-700">ログアウト</button>
            </form>
          </nav>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
