import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/guards';
import { getReferralTree, type MemberNode } from '@/lib/admin/referral';

export default async function ReferralMapPage() {
  await requireAdmin();
  const { roots, stats } = await getReferralTree();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-zinc-900">紹介マップ</h1>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '承認済会員', value: `${stats.total}名` },
          { label: '有料会員',   value: `${stats.paid}名`,         color: 'text-[#085041]' },
          { label: '無料会員',   value: `${stats.free}名`,         color: 'text-zinc-500' },
          { label: '紹介元あり', value: `${stats.with_referrer}名`, color: 'text-[#854F0B]' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-xs text-zinc-400 mb-1">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color ?? 'text-zinc-900'}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6 overflow-x-auto">
        {roots.length === 0 ? (
          <p className="text-sm text-zinc-400">承認済み会員が存在しません</p>
        ) : (
          <div className="font-mono text-sm leading-relaxed">
            {roots.map((node, i) => (
              <TreeNode
                key={node.id}
                node={node}
                depth={0}
                isLast={i === roots.length - 1}
                ancestorHasMore={[]}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TreeNode({
  node,
  depth,
  isLast,
  ancestorHasMore,
}: {
  node: MemberNode;
  depth: number;
  isLast: boolean;
  ancestorHasMore: boolean[];
}) {
  const prefix = ancestorHasMore.map(has => (has ? '│ ' : '  ')).join('');
  const connector = depth === 0 ? '' : isLast ? '└ ' : '├ ';

  const typeLabel = node.member_type === 'paid' ? '有料' : '無料';
  const typeColor = node.member_type === 'paid' ? 'text-[#085041]' : 'text-zinc-400';

  return (
    <>
      <div className="flex items-baseline gap-0 py-0.5 group">
        <span className="whitespace-pre text-zinc-300 select-none">{prefix}{connector}</span>
        <Link
          href={`/admin/members/${node.id}`}
          className="hover:underline text-zinc-800 group-hover:text-[#085041] transition-colors"
        >
          {node.name}
        </Link>
        <span className="text-zinc-400 ml-1">
          {node.member_no ? `（${node.member_no} / ` : '（'}
          <span className={typeColor}>{typeLabel}</span>
          {'）'}
        </span>
        {node.children.length > 0 && (
          <span className="text-xs text-zinc-300 ml-2">▶ {node.children.length}名紹介</span>
        )}
      </div>
      {node.children.map((child, i) => (
        <TreeNode
          key={child.id}
          node={child}
          depth={depth + 1}
          isLast={i === node.children.length - 1}
          ancestorHasMore={[...ancestorHasMore, !isLast]}
        />
      ))}
    </>
  );
}
