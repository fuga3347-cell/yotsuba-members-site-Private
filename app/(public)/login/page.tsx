'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setError('メールアドレスまたはパスワードが正しくありません');
      setLoading(false);
      return;
    }

    router.push('/member');
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#E1F5EE] px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm p-8">
        <h1 className="text-2xl font-bold text-[#085041] mb-6 text-center">ログイン</h1>

        {error && (
          <p className="mb-4 text-sm text-[#791F1F] bg-[#FCEBEB] rounded-lg px-4 py-3">{error}</p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-zinc-700">メールアドレス</span>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="border border-zinc-200 rounded-lg px-3 h-11 text-sm focus:outline-none focus:ring-2 focus:ring-[#085041]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-zinc-700">パスワード</span>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="border border-zinc-200 rounded-lg px-3 h-11 text-sm focus:outline-none focus:ring-2 focus:ring-[#085041]"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="h-11 rounded-lg bg-[#085041] text-white font-medium hover:bg-[#064032] transition-colors disabled:opacity-50 mt-2"
          >
            {loading ? 'ログイン中...' : 'ログイン'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500">
          会員登録申請は
          <Link href="/register" className="text-[#085041] font-medium hover:underline">
            こちら
          </Link>
        </p>
      </div>
    </main>
  );
}
