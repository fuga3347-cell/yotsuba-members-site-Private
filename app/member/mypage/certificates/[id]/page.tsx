import { notFound } from 'next/navigation';
import Link from 'next/link';
import { requireApprovedMember } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils/format';

export default async function CertificateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await requireApprovedMember();
  const supabase = await createClient();

  const { data: cert } = await supabase
    .from('right_completion_notices')
    .select('*, rights(name)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (!cert) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Link href="/member/mypage/certificates" className="text-sm text-zinc-400 hover:text-zinc-700">
          ← 完了通知書一覧
        </Link>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h1 className="text-xl font-bold text-zinc-900 mb-1">{cert.title}</h1>
        <p className="text-sm text-zinc-500 mb-4">
          {(cert.rights as { name: string } | null)?.name}
        </p>
        <div className="flex flex-col gap-2 text-sm text-zinc-600">
          <div className="flex gap-3">
            <span className="text-zinc-400 w-20">発行日</span>
            <span>{formatDate(cert.issued_at)}</span>
          </div>
          {cert.confirmed_at && (
            <div className="flex gap-3">
              <span className="text-zinc-400 w-20">確認日</span>
              <span>{formatDate(cert.confirmed_at)}</span>
            </div>
          )}
          <div className="flex gap-3">
            <span className="text-zinc-400 w-20">状態</span>
            <span>{cert.status === 'unconfirmed' ? '未確認' : cert.status === 'confirmed' ? '確認済' : cert.status}</span>
          </div>
        </div>
      </div>

      <PDFSection certId={cert.id} isUnconfirmed={cert.status === 'unconfirmed'} />
    </div>
  );
}

async function PDFSection({ certId, isUnconfirmed }: { certId: string; isUnconfirmed: boolean }) {
  async function downloadPDF() {
    'use server';
    const { redirect } = await import('next/navigation');
    redirect(`/api/member/certificates/${certId}/signed-url`);
  }

  async function confirmAndDownload() {
    'use server';
    const { createClient: createServerClient } = await import('@/lib/supabase/server');
    const supabase = await createServerClient();
    await supabase.rpc('mark_notice_confirmed', { p_notice_id: certId });
    const { redirect } = await import('next/navigation');
    redirect(`/api/member/certificates/${certId}/signed-url`);
  }

  return (
    <div className="flex gap-3">
      {isUnconfirmed ? (
        <form action={confirmAndDownload}>
          <button
            type="submit"
            className="h-11 px-6 bg-[#085041] text-white rounded-xl font-medium hover:bg-[#064032] transition-colors"
          >
            確認して PDF をダウンロード
          </button>
        </form>
      ) : (
        <form action={downloadPDF}>
          <button
            type="submit"
            className="h-11 px-6 bg-zinc-100 text-zinc-700 rounded-xl font-medium hover:bg-zinc-200 transition-colors"
          >
            PDF をダウンロード
          </button>
        </form>
      )}
    </div>
  );
}
