import Link from 'next/link';
import { requireApprovedMember } from '@/lib/auth/guards';

const sections = [
  { href: '/member/mypage/profile',      label: '会員情報' },
  { href: '/member/mypage/rights',       label: '権利取得確認' },
  { href: '/member/mypage/certificates', label: '完了通知書' },
  { href: '/member/mypage/points',       label: '四つ葉ポイント' },
  { href: '/member/mypage/dividends',    label: '配当・振込確認' },
  { href: '/member/mypage/notifications', label: '通知設定' },
];

export default async function MypagePage() {
  await requireApprovedMember();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold text-zinc-900">マイページ</h1>
      <ul className="flex flex-col gap-2">
        {sections.map(s => (
          <li key={s.href}>
            <Link
              href={s.href}
              className="flex items-center justify-between bg-white rounded-xl px-5 py-4 shadow-sm hover:shadow transition-shadow text-zinc-800 font-medium"
            >
              {s.label}
              <span className="text-zinc-300 text-lg">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
