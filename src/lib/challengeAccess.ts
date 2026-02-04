import { supabase } from './supabase';
import { isDemoAccount } from './demoMode';

export interface ChallengeAccess {
  id: string;
  user_id: string;
  challenge_id: string;
  purchase_date: string;
  expiry_date: string;
  status: 'active' | 'expired' | 'refunded';
  payment_amount: number;
  promo_code_used: string | null;
  discount_applied: number;
  created_at: string;
  updated_at: string;
}

export interface ChallengeCatalogue {
  id: string;
  challenge_id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  difficulty: string;
  duration_days: number;
  is_active: boolean;
}

export interface PromoCode {
  id: string;
  code: string;
  discount_percentage: number;
  max_uses: number | null;
  current_uses: number;
  is_active: boolean;
  expires_at: string | null;
}

export async function checkChallengeAccess(challengeId: string): Promise<boolean> {
  const userId = (await supabase.auth.getUser()).data.user?.id;

  if (userId && await isDemoAccount(userId)) {
    return true;
  }

  const { data, error } = await supabase.rpc('check_challenge_access', {
    p_user_id: userId,
    p_challenge_id: challengeId
  });

  if (error) {
    console.error('Error checking challenge access:', error);
    return false;
  }

  return data || false;
}

export async function getChallengeDetails(challengeId: string): Promise<ChallengeCatalogue | null> {
  const { data, error } = await supabase
    .from('challenges_catalogue')
    .select('*')
    .eq('challenge_id', challengeId)
    .eq('is_active', true)
    .maybeSingle();

  if (error) {
    console.error('Error fetching challenge details:', error);
    return null;
  }

  return data;
}

export async function getAllChallenges(): Promise<ChallengeCatalogue[]> {
  const { data, error } = await supabase
    .from('challenges_catalogue')
    .select('*')
    .eq('is_active', true)
    .order('title');

  if (error) {
    console.error('Error fetching challenges:', error);
    return [];
  }

  return data || [];
}

export async function validatePromoCode(code: string): Promise<PromoCode | null> {
  const { data, error } = await supabase
    .from('challenge_promo_codes')
    .select('*')
    .eq('code', code.toUpperCase())
    .eq('is_active', true)
    .maybeSingle();

  if (error) {
    console.error('Error validating promo code:', error);
    return null;
  }

  if (!data) {
    return null;
  }

  if (data.expires_at && new Date(data.expires_at) < new Date()) {
    return null;
  }

  if (data.max_uses !== null && data.current_uses >= data.max_uses) {
    return null;
  }

  return data;
}

export async function createChallengeAccess(
  challengeId: string,
  paymentAmount: number,
  promoCode?: string,
  discountApplied?: number
): Promise<string | null> {
  const { data, error } = await supabase.rpc('create_challenge_access', {
    p_user_id: (await supabase.auth.getUser()).data.user?.id,
    p_challenge_id: challengeId,
    p_payment_amount: paymentAmount,
    p_promo_code: promoCode || null,
    p_discount_applied: discountApplied || 0
  });

  if (error) {
    console.error('Error creating challenge access:', error);
    return null;
  }

  return data;
}

export async function getUserChallengeAccess(): Promise<ChallengeAccess[]> {
  const { data, error } = await supabase
    .from('challenge_access')
    .select('*')
    .eq('status', 'active')
    .order('purchase_date', { ascending: false });

  if (error) {
    console.error('Error fetching user challenge access:', error);
    return [];
  }

  return data || [];
}

export async function getChallengeAccessStatus(challengeId: string): Promise<{
  hasAccess: boolean;
  daysRemaining: number | null;
  expiryDate: string | null;
}> {
  const userId = (await supabase.auth.getUser()).data.user?.id;

  if (userId && await isDemoAccount(userId)) {
    const futureDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    return {
      hasAccess: true,
      daysRemaining: 365,
      expiryDate: futureDate
    };
  }

  const { data, error } = await supabase
    .from('user_challenge_access_view')
    .select('*')
    .eq('challenge_id', challengeId)
    .maybeSingle();

  if (error || !data) {
    return { hasAccess: false, daysRemaining: null, expiryDate: null };
  }

  return {
    hasAccess: data.has_access,
    daysRemaining: data.days_remaining,
    expiryDate: data.expiry_date
  };
}

export function calculateDiscountedPrice(originalPrice: number, discountPercentage: number): number {
  const discount = (originalPrice * discountPercentage) / 100;
  return Math.max(0, originalPrice - discount);
}
