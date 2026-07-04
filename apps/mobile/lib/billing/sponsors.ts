import { supabase } from '../supabase';

export interface DbSponsorReward {
  id: string;
  sponsor_name: string;
  reward_name: string;
  description: string | null;
  image_url: string | null;
  coin_cost: number;
  stock: number;
  campaign_id: string | null;
  rarity: string | null;
  unlock_condition: string | null;
  is_active: boolean;
}

export interface SponsorClaim {
  id: string;
  child_id: string;
  reward_id: string;
  status: string;
  coins_spent: number;
  created_at: string;
}

export async function fetchActiveSponsorRewards(): Promise<DbSponsorReward[]> {
  const { data } = await supabase
    .from('sponsor_rewards')
    .select('*')
    .eq('is_active', true)
    .gt('stock', 0)
    .order('coin_cost');
  return (data as DbSponsorReward[]) ?? [];
}

export async function claimSponsorReward(childId: string, rewardId: string): Promise<SponsorClaim | null> {
  const { data, error } = await supabase.rpc('claim_sponsor_reward', {
    p_child_id: childId,
    p_reward_id: rewardId,
  });
  if (error) throw new Error(error.message);
  return data as SponsorClaim;
}

export async function resolveSponsorClaim(claimId: string, approve: boolean, note?: string) {
  const { data, error } = await supabase.rpc('resolve_sponsor_claim', {
    p_claim_id: claimId,
    p_approve: approve,
    p_note: note ?? null,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchPendingClaimsForParent(parentId: string) {
  const { data } = await supabase
    .from('sponsor_reward_claims')
    .select('*, sponsor_rewards(reward_name, sponsor_name)')
    .eq('parent_id', parentId)
    .eq('status', 'pending_parent')
    .order('created_at', { ascending: false });
  return data ?? [];
}

export async function fetchActiveCampaigns() {
  const { data } = await supabase
    .from('sponsor_campaigns')
    .select('*, sponsors(name, logo_url)')
    .eq('is_active', true)
    .order('created_at', { ascending: false });
  return data ?? [];
}
