import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getChallengeProgress, startChallenge, toggleChallengeDay } from '../lib/challengeProgress';
import { trackEvent, trackConversion } from '../lib/analytics';

export function useChallengeProgress(challengeId: string, challengeName: string) {
  const { user } = useAuth();
  const [completedDays, setCompletedDays] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [progressId, setProgressId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    loadProgress();
  }, [user, challengeId]);

  const loadProgress = async () => {
    setLoading(true);
    const progress = await getChallengeProgress(challengeId);

    if (progress) {
      setCompletedDays(new Set(progress.completed_days || []));
      setProgressId(progress.id);
    } else {
      const newProgress = await startChallenge(challengeId, challengeName);
      if (newProgress) {
        setProgressId(newProgress.id);
        trackEvent('challenge_started', {
          challenge_id: challengeId,
          challenge_name: challengeName,
        });
      }
    }
    setLoading(false);
  };

  const toggleDay = async (day: number) => {
    if (!user) {
      const newCompleted = new Set(completedDays);
      if (newCompleted.has(day)) {
        newCompleted.delete(day);
      } else {
        newCompleted.add(day);
      }
      setCompletedDays(newCompleted);
      return;
    }

    const newCompleted = new Set(completedDays);
    const isCompleting = !newCompleted.has(day);

    if (newCompleted.has(day)) {
      newCompleted.delete(day);
    } else {
      newCompleted.add(day);
    }
    setCompletedDays(newCompleted);

    const updatedDays = await toggleChallengeDay(challengeId, day);
    if (updatedDays !== null) {
      setCompletedDays(new Set(updatedDays));

      if (isCompleting) {
        const completedCount = updatedDays.length;
        const totalDays = 30;
        const progressPercentage = (completedCount / totalDays) * 100;

        trackEvent('challenge_day_completed', {
          challenge_id: challengeId,
          challenge_name: challengeName,
          day_number: day,
          total_completed: completedCount,
          progress_percentage: Math.round(progressPercentage),
        });

        if (completedCount === totalDays) {
          trackEvent('challenge_fully_completed', {
            challenge_id: challengeId,
            challenge_name: challengeName,
          });
          trackConversion('challenge_completion', {
            value: 0,
            currency: 'USD',
          });
        } else if (completedCount === 15) {
          trackEvent('challenge_progress_milestone', {
            challenge_id: challengeId,
            challenge_name: challengeName,
            milestone: '50_percent',
            total_completed: completedCount,
          });
        } else if (completedCount === 21) {
          trackEvent('challenge_progress_milestone', {
            challenge_id: challengeId,
            challenge_name: challengeName,
            milestone: '70_percent',
            total_completed: completedCount,
          });
        }
      }
    }
  };

  return {
    completedDays,
    toggleDay,
    loading,
    progressId
  };
}
