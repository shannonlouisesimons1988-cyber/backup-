import { supabase } from './supabase';
import { isDemoAccount } from './demoMode';

export interface MembershipStatus {
  hasActiveMembership: boolean;
  membershipType: 'weekly_membership' | 'program_15week' | null;
  expiresAt: string | null;
}

export interface ToolAccessResult {
  hasAccess: boolean;
  reason?: 'no_auth' | 'no_membership' | 'expired';
}

export interface ChallengeAccessResult {
  hasAccess: boolean;
  accessType?: 'membership' | 'standalone_purchase';
  expiresAt?: string;
  reason?: 'no_auth' | 'no_membership' | 'no_purchase';
}

export async function checkMembershipStatus(userId: string): Promise<MembershipStatus> {
  try {
    const { data, error } = await supabase
      .from('memberships')
      .select('membership_type, status, end_date')
      .eq('user_id', userId)
      .eq('status', 'active')
      .in('membership_type', ['weekly_membership', 'program_15week'])
      .maybeSingle();

    if (error) throw error;

    if (data) {
      return {
        hasActiveMembership: true,
        membershipType: data.membership_type,
        expiresAt: data.end_date,
      };
    }

    return {
      hasActiveMembership: false,
      membershipType: null,
      expiresAt: null,
    };
  } catch (error) {
    console.error('Error checking membership status:', error);
    return {
      hasActiveMembership: false,
      membershipType: null,
      expiresAt: null,
    };
  }
}

export async function checkToolAccess(userId: string | undefined): Promise<ToolAccessResult> {
  if (!userId) {
    return { hasAccess: false, reason: 'no_auth' };
  }

  if (await isDemoAccount(userId)) {
    return { hasAccess: true };
  }

  const membershipStatus = await checkMembershipStatus(userId);

  if (!membershipStatus.hasActiveMembership) {
    return { hasAccess: false, reason: 'no_membership' };
  }

  return { hasAccess: true };
}

export async function checkChallengeAccessDetailed(
  userId: string | undefined,
  challengeId: string
): Promise<ChallengeAccessResult> {
  if (!userId) {
    return { hasAccess: false, reason: 'no_auth' };
  }

  if (await isDemoAccount(userId)) {
    return {
      hasAccess: true,
      accessType: 'membership',
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    };
  }

  const membershipStatus = await checkMembershipStatus(userId);
  if (membershipStatus.hasActiveMembership) {
    return {
      hasAccess: true,
      accessType: 'membership',
      expiresAt: membershipStatus.expiresAt || undefined,
    };
  }

  const { data: accessData, error } = await supabase
    .from('challenge_access')
    .select('expiry_date, status')
    .eq('user_id', userId)
    .eq('challenge_id', challengeId)
    .eq('status', 'active')
    .gte('expiry_date', new Date().toISOString())
    .maybeSingle();

  if (error) {
    console.error('Error checking challenge access:', error);
    return { hasAccess: false, reason: 'no_purchase' };
  }

  if (accessData) {
    return {
      hasAccess: true,
      accessType: 'standalone_purchase',
      expiresAt: accessData.expiry_date,
    };
  }

  return { hasAccess: false, reason: 'no_purchase' };
}

export async function checkHubDataRetention(userId: string): Promise<{
  shouldRetainData: boolean;
  retentionExpiresAt: string | null;
}> {
  try {
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('created_at')
      .eq('id', userId)
      .maybeSingle();

    if (profileError) throw profileError;

    const { data: lastMembership, error: membershipError } = await supabase
      .from('memberships')
      .select('end_date, updated_at')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (membershipError) throw membershipError;

    if (!lastMembership) {
      const retentionDate = new Date(profile?.created_at || new Date());
      retentionDate.setMonth(retentionDate.getMonth() + 12);

      return {
        shouldRetainData: new Date() < retentionDate,
        retentionExpiresAt: retentionDate.toISOString(),
      };
    }

    const lastActiveDate = new Date(lastMembership.end_date || lastMembership.updated_at);
    const retentionDate = new Date(lastActiveDate);
    retentionDate.setMonth(retentionDate.getMonth() + 12);

    return {
      shouldRetainData: new Date() < retentionDate,
      retentionExpiresAt: retentionDate.toISOString(),
    };
  } catch (error) {
    console.error('Error checking data retention:', error);
    return {
      shouldRetainData: true,
      retentionExpiresAt: null,
    };
  }
}
