import { supabase } from './supabase';

export const DEMO_ACCOUNT_IDS = [
  '30000000-0000-0000-0000-000000000001',
  '30000000-0000-0000-0000-000000000002',
  '30000000-0000-0000-0000-000000000003',
  '30000000-0000-0000-0000-000000000004',
];

export const DEMO_EMAILS = [
  'demo.admin@mindatlas.com',
  'demo.facilitator@mindatlas.com',
  'demo.clinic@mindatlas.com',
  'demo.client@mindatlas.com',
];

function isDemoEmail(email: string): boolean {
  const lowerEmail = email.toLowerCase();

  if (DEMO_EMAILS.includes(lowerEmail)) {
    return true;
  }

  const demoPatterns = [
    /^client\d+@mindatlas\.com$/,
    /^clinic\d+@mindatlas\.com$/,
    /^facilitator\d+@mindatlas\.com$/,
  ];

  return demoPatterns.some(pattern => pattern.test(lowerEmail));
}

let cachedDemoStatus: boolean | null = null;
let cachedUserId: string | null = null;

export async function isDemoAccount(userId?: string): Promise<boolean> {
  try {
    const checkUserId = userId || (await supabase.auth.getUser()).data.user?.id;

    if (!checkUserId) return false;

    if (cachedUserId === checkUserId && cachedDemoStatus !== null) {
      return cachedDemoStatus;
    }

    if (DEMO_ACCOUNT_IDS.includes(checkUserId)) {
      cachedUserId = checkUserId;
      cachedDemoStatus = true;
      return true;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('is_qa_test')
      .eq('id', checkUserId)
      .maybeSingle();

    const isDemo = profile?.is_qa_test === true;

    cachedUserId = checkUserId;
    cachedDemoStatus = isDemo;

    return isDemo;
  } catch (error) {
    console.error('Error checking demo status:', error);
    return false;
  }
}

export function clearDemoCache() {
  cachedDemoStatus = null;
  cachedUserId = null;
}

export async function shouldBlockWrite(): Promise<boolean> {
  return await isDemoAccount();
}

export async function shouldSkipNotification(): Promise<boolean> {
  return await isDemoAccount();
}

export async function shouldBypassPaymentCheck(): Promise<boolean> {
  return await isDemoAccount();
}

export async function shouldExcludeFromAnalytics(): Promise<boolean> {
  return await isDemoAccount();
}

export function getDemoWarningMessage(): string {
  return 'Demo accounts have read-only access. Changes will not be saved.';
}
