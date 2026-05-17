import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

const navItems = [
  { href: '/admin', label: 'ダッシュボード' },
  { href: '/admin/members', label: '会員管理' },
  { href: '/admin/referral-map', label: '紹介マップ' },
  { href: '/admin/notices', label: 'お知らせ' },
  { href: '/admin/events', label: 'イベント' },
  { href: '/admin/projects', label: '案件管理' },
  { href: '/admin/dividends', label: '配当管理' },
  { href: '/admin/transfers', label: '振込管理' },
  { href: '/admin/points', label: 'ポイント管理' },
  { href: '/admin/rights', label: '権利管理' },
  { href: '/admin/certificates', label: '通知書管理' },
  { href: '/admin/admins', label: '管理者管理' },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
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
    <div className="min-h-screen flex bg-zinc-50">
      <aside className="w-56 bg-[#085041] text-white shrink-0 flex flex-col">
        <div className="px-5 py-5 border-b border-white/10">
          <p className="font-bold text-lg">四つ葉倶楽部</p>
          <p className="text-xs text-white/60">管理画面</p>
        </div>
        <nav className="flex-1 px-3 py-4">
          <ul className="flex flex-col gap-0.5">
            {navItems.map(item => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/10 hover:text-white transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="px-5 py-4 border-t border-white/10">
          <form action={signOut}>
            <button type="submit" className="text-xs text-white/60 hover:text-white">ログアウト</button>
          </form>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-8">{children}</main>
    </div>
  );
}
