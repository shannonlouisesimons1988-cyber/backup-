import { useState, useEffect } from 'react';
import { Heart, TrendingUp, Wind, Calendar, Trash2, Check, Circle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { BackButton } from '../components/BackButton';
import { trackAssessmentCompletion, trackEvent } from '../lib/analytics';
import { ToolAccessWrapper } from '../components/ToolAccessWrapper';
import { MoodTrackerPreview } from '../components/tools/previews/MoodTrackerPreview';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

interface MoodEntry {
  id: string;
  entry_date: string;
  mood_rating: number;
  energy_level: number;
  emotion_tags: string[];
  window_of_tolerance: 'hyperaroused' | 'calm' | 'hypoaroused';
  grounding_practice_done: boolean;
  notes: string;
  created_at: string;
}

interface GroundingPromptProps {
  onComplete: () => void;
}

function GroundingPrompt({ onComplete }: GroundingPromptProps) {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [seconds, setSeconds] = useState(4);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          if (phase === 'inhale') {
            setPhase('hold');
            return 4;
          } else if (phase === 'hold') {
            setPhase('exhale');
            return 6;
          } else {
            clearInterval(timer);
            setTimeout(onComplete, 500);
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, onComplete]);

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
        <Wind className="mx-auto mb-4 text-teal-600" size={48} />
        <h3 className="text-2xl font-serif font-medium text-forest-900 mb-2">
          Let's Ground Together
        </h3>
        <p className="text-mist-700 mb-8">
          Follow the breathing rhythm
        </p>

        <div className="mb-6">
          <div className={`w-32 h-32 mx-auto rounded-full flex items-center justify-center transition-all duration-1000 ${
            phase === 'inhale' ? 'bg-teal-100 scale-110' :
            phase === 'hold' ? 'bg-blue-100 scale-105' :
            'bg-slate-100 scale-90'
          }`}>
            <span className="text-4xl font-bold text-forest-900">{seconds}</span>
          </div>
        </div>

        <p className="text-xl font-medium text-forest-900">
          {phase === 'inhale' && 'Breathe in...'}
          {phase === 'hold' && 'Hold...'}
          {phase === 'exhale' && 'Breathe out...'}
        </p>
      </div>
    </div>
  );
}

interface MoodTrackerPageProps {
  onNavigate: (page: string) => void;
}

export function MoodTrackerPage({ onNavigate }: MoodTrackerPageProps) {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState<'checkin' | 'trends'>('checkin');
  const [moodRating, setMoodRating] = useState<number>(3);
  const [energyLevel, setEnergyLevel] = useState<number>(5);
  const [windowOfTolerance, setWindowOfTolerance] = useState<'hyperaroused' | 'calm' | 'hypoaroused'>('calm');
  const [emotionTags, setEmotionTags] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [showGrounding, setShowGrounding] = useState(false);
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [todayEntry, setTodayEntry] = useState<MoodEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const emotionOptions = [
    'Peaceful', 'Anxious', 'Grateful', 'Overwhelmed', 'Content',
    'Restless', 'Hopeful', 'Sad', 'Energized', 'Numb', 'Connected', 'Isolated'
  ];

  useEffect(() => {
    if (user) {
      loadEntries();
      checkTodayEntry();
    }
  }, [user]);

  const loadEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', user?.id)
        .order('entry_date', { ascending: false })
        .limit(90);

      if (error) throw error;
      setEntries(data || []);
    } catch (error) {
      console.error('Error loading entries:', error);
    }
  };

  const checkTodayEntry = async () => {
    const today = new Date().toISOString().split('T')[0];
    try {
      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', user?.id)
        .eq('entry_date', today)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setTodayEntry(data);
        setMoodRating(data.mood_rating);
        setEnergyLevel(data.energy_level);
        setWindowOfTolerance(data.window_of_tolerance);
        setEmotionTags(data.emotion_tags || []);
        setNotes(data.notes || '');
      }
    } catch (error) {
      console.error('Error checking today entry:', error);
    }
  };

  const handleSaveEntry = async () => {
    if (!user) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      return;
    }

    setLoading(true);
    const today = new Date().toISOString().split('T')[0];

    try {
      const entryData = {
        user_id: user.id,
        entry_date: today,
        mood_rating: moodRating,
        energy_level: energyLevel,
        window_of_tolerance: windowOfTolerance,
        emotion_tags: emotionTags,
        notes: notes,
        grounding_practice_done: showGrounding,
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('mood_entries')
        .upsert(entryData, { onConflict: 'user_id,entry_date' });

      if (error) throw error;

      trackAssessmentCompletion('mood_tracker');
      trackEvent('mood_entry_saved', {
        mood_rating: moodRating,
        energy_level: energyLevel,
        window_of_tolerance: windowOfTolerance,
        emotion_count: emotionTags.length,
        has_notes: !!notes,
        grounding_practice_done: showGrounding,
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      await loadEntries();
      await checkTodayEntry();

      if (moodRating <= 2 && !showGrounding) {
        setShowGrounding(true);
      }
    } catch (error) {
      console.error('Error saving entry:', error);
      trackEvent('mood_entry_save_failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      alert('Failed to save entry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!confirm('Are you sure you want to clear all your mood history? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('mood_entries')
        .delete()
        .eq('user_id', user?.id);

      if (error) throw error;

      setEntries([]);
      setTodayEntry(null);
      setMoodRating(3);
      setEnergyLevel(5);
      setWindowOfTolerance('calm');
      setEmotionTags([]);
      setNotes('');
      alert('Your mood history has been cleared.');
    } catch (error) {
      console.error('Error clearing history:', error);
      alert('Failed to clear history. Please try again.');
    }
  };

  const toggleEmotionTag = (emotion: string) => {
    setEmotionTags(prev =>
      prev.includes(emotion)
        ? prev.filter(e => e !== emotion)
        : [...prev, emotion]
    );
  };

  const getWeeklyData = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    return last7Days.map(date => {
      const entry = entries.find(e => e.entry_date === date);
      return {
        date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        mood: entry?.mood_rating || null,
        energy: entry?.energy_level || null
      };
    });
  };

  const getMonthlyHeatmap = () => {
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      return date.toISOString().split('T')[0];
    });

    return last30Days.map(date => {
      const entry = entries.find(e => e.entry_date === date);
      return {
        date: new Date(date).toLocaleDateString('en-US', { day: 'numeric' }),
        practiced: entry?.grounding_practice_done ? 1 : 0
      };
    });
  };

  const getReflectionInsights = () => {
    const last7Days = entries.slice(0, 7);
    const groundingCount = last7Days.filter(e => e.grounding_practice_done).length;
    const avgMood = last7Days.length > 0
      ? (last7Days.reduce((sum, e) => sum + e.mood_rating, 0) / last7Days.length).toFixed(1)
      : 'N/A';

    return { groundingCount, avgMood, totalEntries: last7Days.length };
  };

  return (
    <ToolAccessWrapper
      toolName="Mood Tracker"
      toolDescription="Track your emotional patterns and discover insights about your wellbeing journey with daily mood and energy check-ins."
      previewComponent={<MoodTrackerPreview />}
    >
    <>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .fade-in {
          animation: fadeIn 0.5s ease-in;
        }
      `}</style>
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-sand-50">
        {showGrounding && (
          <GroundingPrompt onComplete={() => setShowGrounding(false)} />
        )}

        <div className="relative overflow-hidden bg-gradient-to-b from-sky-100 to-white mb-12">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{
              backgroundImage: 'url(https://images.pexels.com/photos/3568039/pexels-photo-3568039.jpeg?auto=compress&cs=tinysrgb&w=1920)',
              filter: 'blur(3px)',
              transform: 'scale(1.1)'
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-sky-50/60 to-white"></div>
          </div>

          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 fade-in">
            <div className="text-center">
              <Heart className="w-14 h-14 text-eucalyptus-600 mx-auto mb-6 drop-shadow" />
              <h1 className="text-4xl md:text-5xl font-serif font-medium text-forest-900 mb-3 drop-shadow-sm">
                Mindful Pulse
              </h1>
              <p className="text-lg md:text-xl text-mist-800 max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
                A gentle space to track your nervous system and emotional landscape
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <BackButton onNavigate={onNavigate} />

        <div className="flex gap-3 mb-8">
          <button
            onClick={() => setActiveView('checkin')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              activeView === 'checkin'
                ? 'bg-eucalyptus-600 text-white shadow-md'
                : 'bg-white text-mist-700 hover:bg-eucalyptus-50 border border-sand-300'
            }`}
          >
            <Heart size={20} />
            Daily Check-In
          </button>
          <button
            onClick={() => setActiveView('trends')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              activeView === 'trends'
                ? 'bg-eucalyptus-600 text-white shadow-md'
                : 'bg-white text-mist-700 hover:bg-eucalyptus-50 border border-sand-300'
            }`}
          >
            <TrendingUp size={20} />
            Trends & Insights
          </button>
        </div>

        {activeView === 'checkin' && (
          <div className="bg-white rounded-2xl shadow-lg border border-sand-200 p-8">
            <div className="mb-8">
              <h2 className="text-2xl font-serif font-medium text-forest-900 mb-2">
                How is your system feeling today?
              </h2>
              <p className="text-mist-600 text-sm">
                There are no right or wrong answers. This is simply a moment to notice.
              </p>
            </div>

            <div className="space-y-8">
              <div>
                <label className="block text-forest-900 font-medium mb-3">
                  Overall Mood
                </label>
                <div className="flex items-center gap-4">
                  {[1, 2, 3, 4, 5].map(value => (
                    <button
                      key={value}
                      onClick={() => setMoodRating(value)}
                      className={`w-14 h-14 rounded-full flex items-center justify-center font-semibold transition-all ${
                        moodRating === value
                          ? 'bg-teal-500 text-white shadow-lg scale-110'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between mt-2 text-xs text-mist-600">
                  <span>Struggling</span>
                  <span>Thriving</span>
                </div>
              </div>

              <div>
                <label className="block text-forest-900 font-medium mb-3">
                  Window of Tolerance
                </label>
                <p className="text-sm text-mist-600 mb-4">
                  Where is your nervous system right now?
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'hypoaroused', label: 'Hypo-aroused', desc: 'Shutdown, numb, foggy' },
                    { value: 'calm', label: 'Calm & Present', desc: 'Grounded, regulated' },
                    { value: 'hyperaroused', label: 'Hyper-aroused', desc: 'Anxious, activated, wired' }
                  ].map(option => (
                    <button
                      key={option.value}
                      onClick={() => setWindowOfTolerance(option.value as any)}
                      className={`p-4 rounded-lg border-2 transition-all text-left ${
                        windowOfTolerance === option.value
                          ? 'border-eucalyptus-500 bg-eucalyptus-50'
                          : 'border-sand-300 bg-white hover:border-eucalyptus-300'
                      }`}
                    >
                      <div className="font-medium text-forest-900 mb-1">{option.label}</div>
                      <div className="text-xs text-mist-600">{option.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-forest-900 font-medium mb-3">
                  Energy Level: {energyLevel}/10
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={energyLevel}
                  onChange={(e) => setEnergyLevel(parseInt(e.target.value))}
                  className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-eucalyptus-600"
                />
                <div className="flex justify-between mt-2 text-xs text-mist-600">
                  <span>Depleted</span>
                  <span>Vibrant</span>
                </div>
              </div>

              <div>
                <label className="block text-forest-900 font-medium mb-3">
                  What emotions are present?
                </label>
                <p className="text-sm text-mist-600 mb-4">
                  Select all that apply
                </p>
                <div className="flex flex-wrap gap-2">
                  {emotionOptions.map(emotion => (
                    <button
                      key={emotion}
                      onClick={() => toggleEmotionTag(emotion)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        emotionTags.includes(emotion)
                          ? 'bg-eucalyptus-500 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {emotion}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-forest-900 font-medium mb-3">
                  Grounding Notes (Optional)
                </label>
                <p className="text-sm text-mist-600 mb-4">
                  What would help you feel more grounded today?
                </p>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 bg-slate-50"
                  placeholder="I notice... I need... I'm grateful for..."
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={handleSaveEntry}
                    disabled={loading}
                    className="flex items-center gap-2 px-8 py-3 bg-eucalyptus-600 text-white rounded-lg font-medium hover:bg-eucalyptus-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                  >
                    {saved ? (
                      <>
                        <Check size={20} />
                        Saved
                      </>
                    ) : (
                      <>
                        <Heart size={20} />
                        {todayEntry ? 'Update Check-In' : 'Save Check-In'}
                      </>
                    )}
                  </button>

                  {(moodRating <= 2 || windowOfTolerance !== 'calm') && (
                    <button
                      onClick={() => setShowGrounding(true)}
                      className="flex items-center gap-2 px-6 py-3 bg-teal-100 text-teal-800 rounded-lg font-medium hover:bg-teal-200 transition-all"
                    >
                      <Wind size={20} />
                      Quick Grounding
                    </button>
                  )}
                </div>

                {!user && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <p className="text-sm text-amber-900">
                      To save these results and track your progress in 'My Hub,' please{' '}
                      <button
                        onClick={() => onNavigate('home')}
                        className="font-semibold underline hover:text-amber-700"
                      >
                        Sign In
                      </button>
                      {' '}or{' '}
                      <button
                        onClick={() => onNavigate('home')}
                        className="font-semibold underline hover:text-amber-700"
                      >
                        Create an Account
                      </button>
                      .
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeView === 'trends' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg border border-sand-200 p-8">
              <h2 className="text-2xl font-serif font-medium text-forest-900 mb-6 flex items-center gap-2">
                <Calendar size={24} className="text-eucalyptus-600" />
                Your Reflections
              </h2>

              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="bg-eucalyptus-50 rounded-lg p-6 border border-eucalyptus-200">
                  <div className="text-3xl font-bold text-eucalyptus-700 mb-2">
                    {getReflectionInsights().groundingCount}
                  </div>
                  <div className="text-sm text-mist-700">
                    Grounding practices this week
                  </div>
                </div>
                <div className="bg-teal-50 rounded-lg p-6 border border-teal-200">
                  <div className="text-3xl font-bold text-teal-700 mb-2">
                    {getReflectionInsights().avgMood}
                  </div>
                  <div className="text-sm text-mist-700">
                    Average mood (7 days)
                  </div>
                </div>
                <div className="bg-amber-50 rounded-lg p-6 border border-amber-200">
                  <div className="text-3xl font-bold text-amber-700 mb-2">
                    {getReflectionInsights().totalEntries}
                  </div>
                  <div className="text-sm text-mist-700">
                    Check-ins this week
                  </div>
                </div>
              </div>

              {getReflectionInsights().groundingCount >= 4 && (
                <div className="bg-gradient-to-r from-eucalyptus-50 to-teal-50 rounded-lg p-6 mb-8 border border-eucalyptus-200">
                  <div className="flex items-start gap-3">
                    <Circle className="text-eucalyptus-600 flex-shrink-0 mt-1" size={24} />
                    <div>
                      <h3 className="font-semibold text-forest-900 mb-1">
                        Beautiful Consistency
                      </h3>
                      <p className="text-mist-700 text-sm">
                        You've practiced grounding {getReflectionInsights().groundingCount} times this week.
                        Your nervous system is learning to return to regulation.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-sand-200 p-8">
              <h3 className="text-xl font-semibold text-forest-900 mb-6">
                Weekly Mood & Energy
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={getWeeklyData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                  <XAxis dataKey="date" stroke="#78716c" />
                  <YAxis stroke="#78716c" domain={[0, 10]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #d6d3d1',
                      borderRadius: '8px'
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="mood"
                    stroke="#14b8a6"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                    name="Mood"
                  />
                  <Line
                    type="monotone"
                    dataKey="energy"
                    stroke="#0891b2"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                    name="Energy"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-sand-200 p-8">
              <h3 className="text-xl font-semibold text-forest-900 mb-6">
                Grounding Practice Consistency (30 Days)
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={getMonthlyHeatmap()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                  <XAxis dataKey="date" stroke="#78716c" />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #d6d3d1',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="practiced" radius={[8, 8, 0, 0]}>
                    {getMonthlyHeatmap().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.practiced ? '#14b8a6' : '#e7e5e4'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-sand-200 p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-forest-900">
                  Data & Privacy
                </h3>
                <button
                  onClick={handleClearHistory}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-lg font-medium hover:bg-red-100 transition-all border border-red-200"
                >
                  <Trash2 size={18} />
                  Clear My History
                </button>
              </div>
              <p className="text-sm text-mist-700 leading-relaxed">
                Your mood data is private and encrypted. Only you can see your entries.
                You have full control and can delete your history at any time.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
    </>
    </ToolAccessWrapper>
  );
}
