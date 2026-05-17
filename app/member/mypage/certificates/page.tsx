import Link from 'next/link';
import { requireApprovedMember } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils/format';

export default async function CertificatesPage() {
  const { user } = await requireApprovedMember();
  const supabase = await createClient();

  const { data: certs } = await supabase
    .from('right_completion_notices')
    .select('*, rights(name)')
    .eq('user_id', user.id)
    .order('issued_at', { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold text-zinc-900">完了通知書</h1>

      {certs && certs.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {certs.map(cert => (
            <li key={cert.id}>
              <Link
                href={`/member/mypage/certificates/${cert.id}`}
                className="flex items-start justify-between bg-white rounded-2xl p-5 shadow-sm hover:shadow transition-shadow"
              >
                <div>
                  <p className="font-medium text-zinc-800">{cert.title}</p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {(cert.rights as { name: string } | null)?.name}
                  </p>
                  <p className="text-xs text-zinc-400 mt-1">発行日: {formatDate(cert.issued_at)}</p>
                </div>
                <div className="shrink-0 ml-3">
                  {cert.status === 'unconfirmed' ? (
                    <span className="text-xs bg-[#FAEEDA] text-[#854F0B] rounded-full px-2.5 py-1">未確認</span>
                  ) : (
                    <span className="text-xs bg-[#E1F5EE] text-[#085041] rounded-full px-2.5 py-1">確認済</span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-zinc-400 bg-white rounded-2xl p-5 text-center">
          完了通知書はありません
        </p>
      )}
    </div>
  );
}
