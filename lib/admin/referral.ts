import { createClient } from '@/lib/supabase/server';

export type MemberNode = {
  id: string;
  name: string;
  member_no: string | null;
  member_number: string | null;
  member_type: 'free' | 'paid';
  status: string;
  referred_by_user_id: string | null;
  children: MemberNode[];
};

export type ReferralStats = {
  total: number;
  paid: number;
  free: number;
  with_referrer: number;
};

type RawProfile = {
  id: string;
  name: string;
  member_no: string | null;
  member_number: string | null;
  member_type: string;
  status: string;
  referred_by_user_id: string | null;
};

export function buildReferralTree(profiles: RawProfile[]): {
  roots: MemberNode[];
  stats: ReferralStats;
} {
  const nodeMap = new Map<string, MemberNode>();
  for (const p of profiles) {
    nodeMap.set(p.id, {
      id: p.id,
      name: p.name,
      member_no: p.member_no,
      member_number: p.member_number,
      member_type: p.member_type === 'paid' ? 'paid' : 'free',
      status: p.status,
      referred_by_user_id: p.referred_by_user_id,
      children: [],
    });
  }

  const placed = new Set<string>();
  const roots: MemberNode[] = [];

  for (const node of nodeMap.values()) {
    const parentId = node.referred_by_user_id;
    if (parentId && nodeMap.has(parentId) && parentId !== node.id) {
      nodeMap.get(parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
    placed.add(node.id);
  }

  const sortNodes = (nodes: MemberNode[]) => {
    nodes.sort((a, b) => {
      if (a.member_no && b.member_no) return a.member_no.localeCompare(b.member_no);
      if (a.member_no) return -1;
      if (b.member_no) return 1;
      return a.name.localeCompare(b.name, 'ja');
    });
    nodes.forEach(n => sortNodes(n.children));
  };
  sortNodes(roots);

  const all = [...nodeMap.values()];
  const stats: ReferralStats = {
    total: all.length,
    paid: all.filter(n => n.member_type === 'paid').length,
    free: all.filter(n => n.member_type === 'free').length,
    with_referrer: all.filter(n => n.referred_by_user_id !== null).length,
  };

  return { roots, stats };
}

export async function getReferralTree() {
  const supabase = await createClient();

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, name, member_no, member_number, member_type, status, referred_by_user_id')
    .eq('status', 'approved')
    .order('member_no', { ascending: true, nullsFirst: false });

  return buildReferralTree((profiles ?? []) as RawProfile[]);
}
