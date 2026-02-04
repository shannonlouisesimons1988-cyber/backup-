import { useState, useEffect } from 'react';
import { Heart, TrendingUp, TrendingDown, Minus, CheckCircle, Circle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface MoodTrackerWidgetProps {
  onNavigate: (page: string) => void;
}

interface MoodEntry {
  id: string;
  entry_date: string;
  mood_rating: number;
  energy_level: number;
  window_of_tolerance: string;
}

export function MoodTrackerWidget({ onNavigate }: MoodTrackerWidgetProps) {
  const { user } = useAuth();
  const [todayCheckedIn, setTodayCheckedIn] = useState(false);
  const [weeklyAverage, setWeeklyAverage] = useState<number | null>(null);
  const [trend, setTrend] = useState<'up' | 'down' | 'stable'>('stable');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadMoodSummary();
    }
  }, [user]);

  const loadMoodSummary = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const sevenDaysAgoStr = sevenDaysAgo.toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', user?.id)
        .gte('entry_date', sevenDaysAgoStr)
        .order('entry_date', { ascending: false });

      if (error) throw error;

      const entries = (data || []) as MoodEntry[];

      const todayEntry = entries.find(e => e.entry_date === today);
      setTodayCheckedIn(!!todayEntry);

      if (entries.length > 0) {
        const avgMood = entries.reduce((sum, e) => sum + e.mood_rating, 0) / entries.length;
        setWeeklyAverage(avgMood);

        const recentEntries = entries.slice(0, 3);
        const olderEntries = entries.slice(3, 6);

        if (recentEntries.length > 0 && olderEntries.length > 0) {
          const recentAvg = recentEntries.reduce((sum, e) => sum + e.mood_rating, 0) / recentEntries.length;
          const olderAvg = olderEntries.reduce((sum, e) => sum + e.mood_rating, 0) / olderEntries.length;
          const diff = recentAvg - olderAvg;

          if (diff > 0.5) setTrend('up');
          else if (diff < -0.5) setTrend('down');
          else setTrend('stable');
        }
      }
    } catch (error) {
      console.error('Error loading mood summary:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-8 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => onNavigate('mood-tracker')}
      className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left w-full"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="bg-teal-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
          <Heart className="text-teal-700" size={24} />
        </div>
        {todayCheckedIn ? (
          <CheckCircle className="text-eucalyptus-600" size={20} />
        ) : (
          <Circle className="text-gray-300" size={20} />
        )}
      </div>

      <h3 className="font-semibold text-gray-900 mb-1">Mindful Pulse</h3>
      <p className="text-sm text-gray-600 mb-3">
        {todayCheckedIn ? "Checked in today" : "Haven't checked in yet"}
      </p>

      {weeklyAverage !== null && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">7-day average:</span>
            <span className="text-lg font-bold text-gray-900">
              {weeklyAverage.toFixed(1)}/5
            </span>
          </div>
          <div className="flex items-center gap-2">
            {trend === 'up' && (
              <>
                <TrendingUp className="text-eucalyptus-600" size={16} />
                <span className="text-xs text-eucalyptus-700 font-medium">Improving</span>
              </>
            )}
            {trend === 'down' && (
              <>
                <TrendingDown className="text-amber-600" size={16} />
                <span className="text-xs text-amber-700 font-medium">Needs attention</span>
              </>
            )}
            {trend === 'stable' && (
              <>
                <Minus className="text-blue-600" size={16} />
                <span className="text-xs text-blue-700 font-medium">Steady</span>
              </>
            )}
          </div>
        </div>
      )}

      {weeklyAverage === null && (
        <p className="text-xs text-gray-500">Start tracking to see insights</p>
      )}
    </button>
  );
}
