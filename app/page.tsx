import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#E1F5EE] px-4">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[#085041] mb-2">四つ葉倶楽部</h1>
        <p className="text-zinc-600 mb-8">会員専用サイト</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-[#085041] px-6 text-white font-medium hover:bg-[#064032] transition-colors"
          >
            ログイン
          </Link>
          <Link
            href="/register"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-[#085041] px-6 text-[#085041] font-medium hover:bg-[#E1F5EE] transition-colors"
          >
            会員登録申請
          </Link>
        </div>
      </div>
    </main>
  );
}
