'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function SetupMfaPage() {
  const router = useRouter();
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [factorId, setFactorId] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState<'enroll' | 'verify'>('enroll');

  useEffect(() => {
    async function enroll() {
      const supabase = createClient();
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' });
      if (error || !data) {
        setError(error?.message ?? '2FA の設定に失敗しました');
        return;
      }
      setFactorId(data.id);
      setQrCode(data.totp.qr_code);
      setSecret(data.totp.secret);
      setStep('verify');
    }
    enroll();
  }, []);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const supabase = createClient();

    const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
    if (challengeError || !challenge) {
      setError('チャレンジの作成に失敗しました');
      return;
    }

    const { error: verifyError } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code,
    });

    if (verifyError) {
      setError('コードが正しくありません');
      return;
    }

    const { error: markError } = await supabase.rpc('mark_mfa_enrolled');
    if (markError) {
      setError('設定の保存に失敗しました: ' + markError.message);
      return;
    }

    router.push('/admin');
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm p-8">
        <h1 className="text-2xl font-bold text-zinc-900 mb-2">2FA 設定</h1>
        <p className="text-sm text-zinc-500 mb-6">管理者は二段階認証の設定が必須です。</p>

        {error && (
          <p className="mb-4 text-sm text-[#791F1F] bg-[#FCEBEB] rounded-lg px-4 py-3">{error}</p>
        )}

        {step === 'verify' && qrCode && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrCode} alt="QR Code" className="w-48 h-48" />
              <p className="text-xs text-zinc-400 text-center break-all">
                QR コードを読み取れない場合はこのコードを入力してください:<br />
                <code className="font-mono text-zinc-700">{secret}</code>
              </p>
            </div>
            <form onSubmit={handleVerify} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium text-zinc-700">認証アプリの 6 桁コード</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  required
                  className="border border-zinc-200 rounded-lg px-3 h-11 text-sm focus:outline-none focus:ring-2 focus:ring-[#085041] tracking-widest text-center text-lg"
                />
              </label>
              <button
                type="submit"
                className="h-11 rounded-lg bg-[#085041] text-white font-medium hover:bg-[#064032] transition-colors"
              >
                確認して完了
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
