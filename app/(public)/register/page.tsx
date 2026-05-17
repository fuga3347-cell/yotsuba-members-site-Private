'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function RegisterPage() {
  const [form, setForm] = useState({ email: '', password: '', name: '', phone: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = createClient();
    const { data, error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
    });

    if (authError || !data.user) {
      setError(authError?.message ?? '登録に失敗しました');
      setLoading(false);
      return;
    }

    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id,
      email: form.email,
      name: form.name,
      phone: form.phone || null,
    });

    if (profileError) {
      setError('プロフィールの作成に失敗しました');
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#E1F5EE] px-4">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm p-8 text-center">
          <h1 className="text-2xl font-bold text-[#085041] mb-4">申請を受け付けました</h1>
          <p className="text-zinc-600 text-sm mb-6">
            管理者が内容を確認後、承認メールをお送りします。
          </p>
          <Link href="/login" className="text-[#085041] font-medium hover:underline text-sm">
            ログインページへ
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#E1F5EE] px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm p-8">
        <h1 className="text-2xl font-bold text-[#085041] mb-6 text-center">会員登録申請</h1>

        {error && (
          <p className="mb-4 text-sm text-[#791F1F] bg-[#FCEBEB] rounded-lg px-4 py-3">{error}</p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {[
            { label: 'お名前', key: 'name', type: 'text', required: true },
            { label: 'メールアドレス', key: 'email', type: 'email', required: true },
            { label: 'パスワード', key: 'password', type: 'password', required: true },
            { label: '電話番号（任意）', key: 'phone', type: 'tel', required: false },
          ].map(({ label, key, type, required }) => (
            <label key={key} className="flex flex-col gap-1">
              <span className="text-sm font-medium text-zinc-700">{label}</span>
              <input
                type={type}
                value={form[key as keyof typeof form]}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                required={required}
                className="border border-zinc-200 rounded-lg px-3 h-11 text-sm focus:outline-none focus:ring-2 focus:ring-[#085041]"
              />
            </label>
          ))}
          <button
            type="submit"
            disabled={loading}
            className="h-11 rounded-lg bg-[#085041] text-white font-medium hover:bg-[#064032] transition-colors disabled:opacity-50 mt-2"
          >
            {loading ? '送信中...' : '申請する'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500">
          すでにアカウントをお持ちの方は
          <Link href="/login" className="text-[#085041] font-medium hover:underline">
            ログイン
          </Link>
        </p>
      </div>
    </main>
  );
}
