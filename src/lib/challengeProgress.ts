import { supabase } from './supabase';
import { isDemoAccount } from './demoMode';

const DEMO_PROGRESS_KEY = 'mindatlas_demo_progress';

function getDemoProgress(): Record<string, ChallengeProgress> {
  try {
    const stored = localStorage.getItem(DEMO_PROGRESS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function setDemoProgress(progress: Record<string, ChallengeProgress>): void {
  try {
    localStorage.setItem(DEMO_PROGRESS_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error('Error saving demo progress:', error);
  }
}

export interface ChallengeProgress {
  id: string;
  user_id: string;
  challenge_id: string;
  challenge_name: string;
  started_at: string;
  completed_days: number[];
  status: 'active' | 'completed' | 'abandoned';
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export async function getChallengeProgress(challengeId: string): Promise<ChallengeProgress | null> {
  const userId = (await supabase.auth.getUser()).data.user?.id;

  if (userId && await isDemoAccount(userId)) {
    const allProgress = getDemoProgress();
    return allProgress[challengeId] || null;
  }

  const { data, error } = await supabase
    .from('challenge_progress')
    .select('*')
    .eq('challenge_id', challengeId)
    .eq('status', 'active')
    .maybeSingle();

  if (error) {
    console.error('Error loading challenge progress:', error);
    return null;
  }

  return data;
}

export async function startChallenge(challengeId: string, challengeName: string): Promise<ChallengeProgress | null> {
  const userId = (await supabase.auth.getUser()).data.user?.id;

  if (userId && await isDemoAccount(userId)) {
    const allProgress = getDemoProgress();
    const newProgress: ChallengeProgress = {
      id: `demo-${challengeId}-${Date.now()}`,
      user_id: userId,
      challenge_id: challengeId,
      challenge_name: challengeName,
      started_at: new Date().toISOString(),
      completed_days: [],
      status: 'active',
      completed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    allProgress[challengeId] = newProgress;
    setDemoProgress(allProgress);
    return newProgress;
  }

  const { data, error } = await supabase
    .from('challenge_progress')
    .insert({
      challenge_id: challengeId,
      challenge_name: challengeName,
      status: 'active',
      completed_days: []
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error starting challenge:', error);
    return null;
  }

  return data;
}

export async function toggleChallengeDay(challengeId: string, day: number): Promise<number[] | null> {
  const userId = (await supabase.auth.getUser()).data.user?.id;
  let progress = await getChallengeProgress(challengeId);

  if (!progress) {
    return null;
  }

  const completedDays = progress.completed_days || [];
  let newCompletedDays: number[];

  if (completedDays.includes(day)) {
    newCompletedDays = completedDays.filter(d => d !== day);
  } else {
    newCompletedDays = [...completedDays, day].sort((a, b) => a - b);
  }

  const isCompleted = newCompletedDays.length === 30 && newCompletedDays.includes(30);

  if (userId && await isDemoAccount(userId)) {
    const allProgress = getDemoProgress();
    if (allProgress[challengeId]) {
      allProgress[challengeId].completed_days = newCompletedDays;
      allProgress[challengeId].status = isCompleted ? 'completed' : 'active';
      allProgress[challengeId].completed_at = isCompleted ? new Date().toISOString() : null;
      allProgress[challengeId].updated_at = new Date().toISOString();
      setDemoProgress(allProgress);
      return newCompletedDays;
    }
    return null;
  }

  const { data, error } = await supabase
    .from('challenge_progress')
    .update({
      completed_days: newCompletedDays,
      status: isCompleted ? 'completed' : 'active',
      completed_at: isCompleted ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    })
    .eq('id', progress.id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error toggling challenge day:', error);
    return null;
  }

  return data.completed_days;
}

export async function getActiveChallenges(): Promise<ChallengeProgress[]> {
  const userId = (await supabase.auth.getUser()).data.user?.id;

  if (userId && await isDemoAccount(userId)) {
    const allProgress = getDemoProgress();
    return Object.values(allProgress).filter(p => p.status === 'active');
  }

  const { data, error } = await supabase
    .from('challenge_progress')
    .select('*')
    .eq('status', 'active')
    .order('started_at', { ascending: false });

  if (error) {
    console.error('Error loading active challenges:', error);
    return [];
  }

  return data || [];
}
