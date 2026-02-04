import { useEffect, useState } from 'react';
import { Calendar, Download, Users, BookOpen, Award, FileText, MessageSquare, CheckCircle, Clock, Send, Brain, TrendingUp, Shield, Sparkles, Target } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Booking, Download as DownloadType, IntegrationJournalEntry } from '../lib/supabase';
import { MoodTrackerWidget } from '../components/MoodTrackerWidget';
import { BackButton } from '../components/BackButton';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ToolAccessWrapper } from '../components/ToolAccessWrapper';
import { IntegrationHubPreview } from '../components/tools/previews/IntegrationHubPreview';

interface IntegrationHubPageProps {
  onNavigate: (page: string) => void;
}

interface PeerCircleSignup {
  id: string;
  preferred_day: string;
  status: string;
  created_at: string;
}

interface ClientNote {
  id: string;
  note_text: string;
  is_read: boolean;
  created_at: string;
}

interface DailyPromptResponse {
  id: string;
  day_of_week: string;
  category: string;
  prompt_text: string;
  response: string;
  created_at: string;
  updated_at: string;
}

interface GoalResponse {
  id: string;
  timeframe: 'daily' | 'weekly' | 'monthly' | 'yearly';
  prompt_text: string;
  response: string;
  created_at: string;
  updated_at: string;
}

interface CoreBeliefsAssessment {
  id: string;
  protective_scores: Record<string, number>;
  adaptive_scores: Record<string, number>;
  completed_at: string;
}

interface ModalityResult {
  modality_result: string;
  updated_at: string;
}

interface MoodEntry {
  id: string;
  entry_date: string;
  mood_rating: number;
  energy_level: number;
}

export function IntegrationHubPage({ onNavigate }: IntegrationHubPageProps) {
  const { profile, user } = useAuth();
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
  const [availableDownloads, setAvailableDownloads] = useState<DownloadType[]>([]);
  const [journalEntries, setJournalEntries] = useState<IntegrationJournalEntry[]>([]);
  const [dailyPromptResponses, setDailyPromptResponses] = useState<DailyPromptResponse[]>([]);
  const [goalResponses, setGoalResponses] = useState<GoalResponse[]>([]);
  const [peerCircleSignups, setPeerCircleSignups] = useState<PeerCircleSignup[]>([]);
  const [clientNotes, setClientNotes] = useState<ClientNote[]>([]);
  const [coreBeliefsAssessment, setCoreBeliefsAssessment] = useState<CoreBeliefsAssessment | null>(null);
  const [modalityResult, setModalityResult] = useState<ModalityResult | null>(null);
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([]);
  const [newNote, setNewNote] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const promises: any[] = [
        supabase
          .from('bookings')
          .select('*')
          .eq('status', 'scheduled')
          .gte('scheduled_at', new Date().toISOString())
          .order('scheduled_at', { ascending: true })
          .limit(3),
        supabase
          .from('downloads')
          .select('*')
          .order('created_at', { ascending: false }),
      ];

      if (user) {
        promises.push(
          supabase
            .from('integration_journal_entries')
            .select('*')
            .eq('user_id', user.id)
            .order('updated_at', { ascending: false })
            .limit(5),
          supabase
            .from('daily_prompt_responses')
            .select('*')
            .eq('user_id', user.id)
            .order('updated_at', { ascending: false })
            .limit(5),
          supabase
            .from('goal_responses')
            .select('*')
            .eq('user_id', user.id)
            .order('updated_at', { ascending: false })
            .limit(5),
          supabase
            .from('peer_circle_signups')
            .select('id, preferred_day, status, created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('client_facilitator_notes')
            .select('*')
            .eq('client_id', user.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('core_beliefs_assessments')
            .select('id, protective_scores, adaptive_scores, completed_at')
            .eq('user_id', user.id)
            .order('completed_at', { ascending: false })
            .limit(1),
          supabase
            .from('journey')
            .select('modality_result, updated_at')
            .eq('user_id', user.id)
            .maybeSingle(),
          supabase
            .from('mood_entries')
            .select('id, entry_date, mood_rating, energy_level')
            .eq('user_id', user.id)
            .order('entry_date', { ascending: false })
            .limit(7)
        );
      }

      const results = await Promise.all(promises);

      const [bookingsRes, downloadsRes] = results;

      if (bookingsRes.error) throw bookingsRes.error;
      if (downloadsRes.error) throw downloadsRes.error;

      setUpcomingBookings(bookingsRes.data || []);
      setAvailableDownloads(downloadsRes.data || []);

      if (user && results.length > 2) {
        const [, , journalRes, dailyPromptsRes, goalRes, signupsRes, notesRes, coreBeliefsRes, modalityRes, moodRes] = results;

        if (journalRes && !journalRes.error) {
          setJournalEntries(journalRes.data || []);
        }

        if (dailyPromptsRes && !dailyPromptsRes.error) {
          setDailyPromptResponses(dailyPromptsRes.data || []);
        }

        if (goalRes && !goalRes.error) {
          setGoalResponses(goalRes.data || []);
        }

        if (signupsRes && !signupsRes.error) {
          setPeerCircleSignups(signupsRes.data || []);
        }

        if (notesRes && !notesRes.error) {
          setClientNotes(notesRes.data || []);
        }

        if (coreBeliefsRes && !coreBeliefsRes.error && coreBeliefsRes.data && coreBeliefsRes.data.length > 0) {
          setCoreBeliefsAssessment(coreBeliefsRes.data[0]);
        }

        if (modalityRes && !modalityRes.error && modalityRes.data) {
          setModalityResult(modalityRes.data as unknown as ModalityResult);
        }

        if (moodRes && !moodRes.error && moodRes.data) {
          setMoodEntries(moodRes.data);
        }
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getWeeklyMoodData = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    return last7Days.map(date => {
      const entry = moodEntries.find(e => e.entry_date === date);
      return {
        date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        mood: entry?.mood_rating || null,
        energy: entry?.energy_level || null
      };
    });
  };

  const handleSubmitNote = async () => {
    if (!user || !newNote.trim()) return;

    setSubmittingNote(true);
    try {
      const { error } = await supabase
        .from('client_facilitator_notes')
        .insert({
          client_id: user.id,
          note_text: newNote.trim()
        });

      if (error) throw error;

      setNewNote('');
      await loadDashboardData();
    } catch (error) {
      console.error('Error submitting note:', error);
      alert('Failed to submit note. Please try again.');
    } finally {
      setSubmittingNote(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center text-gray-600">Loading your dashboard...</div>
      </div>
    );
  }

  return (
    <ToolAccessWrapper
      toolName="Integration Hub"
      toolDescription="Your central space for reflection and integration with guided prompts and frameworks."
      previewComponent={<IntegrationHubPreview />}
    >
      <div className="bg-stone-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <BackButton onNavigate={onNavigate} />
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {profile?.full_name || 'Friend'}
            </h1>
            <p className="text-gray-600">Your integration journey continues here.</p>
          </div>

        {peerCircleSignups.length > 0 && (
          <div className="bg-gradient-to-r from-eucalyptus-50 to-teal-50 border border-eucalyptus-200 rounded-xl p-6 mb-8">
            <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
              <Users className="mr-2 text-eucalyptus-700" size={20} />
              Your Active Sign-Ups
            </h3>
            <div className="space-y-3">
              {peerCircleSignups.map((signup) => (
                <div key={signup.id} className="bg-white rounded-lg p-4 border border-eucalyptus-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-forest-900">Peer Circle Interest</p>
                      <p className="text-sm text-mist-600">
                        Preferred day: {signup.preferred_day}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {signup.status === 'pending' && (
                        <span className="flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-800 text-sm font-medium rounded-full">
                          <Clock size={14} />
                          Pending
                        </span>
                      )}
                      {signup.status === 'confirmed' && (
                        <span className="flex items-center gap-1 px-3 py-1 bg-eucalyptus-100 text-eucalyptus-800 text-sm font-medium rounded-full">
                          <CheckCircle size={14} />
                          Confirmed
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-mist-600 mt-2">
                    Registered {new Date(signup.created_at).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MoodTrackerWidget onNavigate={onNavigate} />

          <button
            onClick={() => onNavigate('modality-matcher')}
            className="bg-gradient-to-br from-sand-50 to-amber-50 p-6 rounded-lg shadow-sm border-2 border-amber-200 hover:shadow-md transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="bg-amber-100 w-12 h-12 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <Award className="text-amber-700" size={24} />
              </div>
              {modalityResult && (
                <CheckCircle className="text-eucalyptus-600" size={20} />
              )}
            </div>
            <h3 className="font-semibold text-forest-900 mb-1">My Modality Map</h3>
            {modalityResult ? (
              <>
                <p className="text-sm font-medium text-amber-700 mb-1">
                  {modalityResult.modality_result}
                </p>
                <p className="text-xs text-mist-600 mt-2">
                  Last updated {new Date(modalityResult.updated_at).toLocaleDateString()}
                </p>
              </>
            ) : (
              <p className="text-sm text-mist-700">
                Discover your ideal modality
              </p>
            )}
          </button>

          <button
            onClick={() => coreBeliefsAssessment ? onNavigate(`id-core-belief-results?id=${coreBeliefsAssessment.id}`) : onNavigate('id-core-beliefs')}
            className="bg-gradient-to-br from-eucalyptus-50 to-teal-50 p-6 rounded-lg shadow-sm border-2 border-eucalyptus-200 hover:shadow-md transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="bg-eucalyptus-100 w-12 h-12 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <Brain className="text-eucalyptus-700" size={24} />
              </div>
              {coreBeliefsAssessment && (
                <TrendingUp className="text-eucalyptus-600" size={20} />
              )}
            </div>
            <h3 className="font-semibold text-forest-900 mb-1">Core Beliefs Map</h3>
            <p className="text-sm text-mist-700">
              {coreBeliefsAssessment ? 'View your internal map' : 'Discover your belief system'}
            </p>
            {coreBeliefsAssessment && (
              <p className="text-xs text-eucalyptus-600 mt-2">
                Last completed {new Date(coreBeliefsAssessment.completed_at).toLocaleDateString()}
              </p>
            )}
          </button>

          <button
            onClick={() => onNavigate('bookings')}
            className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center">
                <Calendar className="text-blue-700" size={24} />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {upcomingBookings.length}
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Upcoming Sessions</h3>
            <p className="text-sm text-gray-600">Book 1:1 integration sessions</p>
          </button>

          <button
            onClick={() => onNavigate('circles')}
            className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="bg-amber-100 w-12 h-12 rounded-full flex items-center justify-center">
                <Users className="text-amber-700" size={24} />
              </div>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Peer Circles</h3>
            <p className="text-sm text-gray-600">Join group support sessions</p>
          </button>

          <button
            onClick={() => onNavigate('downloads')}
            className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center">
                <Download className="text-green-700" size={24} />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {availableDownloads.length}
              </span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Journal Prompts</h3>
            <p className="text-sm text-gray-600">Download integration resources</p>
          </button>
        </div>

        {moodEntries.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg border border-sand-200 p-8 mb-8">
            <h3 className="text-2xl font-serif font-medium text-forest-900 mb-6 flex items-center">
              <TrendingUp className="mr-3 text-teal-600" size={28} />
              7-Day Mood & Energy Trends
            </h3>
            <p className="text-sm text-mist-600 mb-6">
              Track how your emotional landscape and energy levels have shifted over the past week
            </p>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={getWeeklyMoodData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                <XAxis
                  dataKey="date"
                  stroke="#78716c"
                  style={{ fontSize: '14px' }}
                />
                <YAxis
                  stroke="#78716c"
                  domain={[0, 10]}
                  style={{ fontSize: '14px' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #d6d3d1',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '14px' }}
                />
                <Line
                  type="monotone"
                  dataKey="mood"
                  stroke="#14b8a6"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#14b8a6' }}
                  name="Mood (1-5)"
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="energy"
                  stroke="#0891b2"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#0891b2' }}
                  name="Energy (1-10)"
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-6 bg-eucalyptus-50 rounded-lg p-4">
              <p className="text-sm text-mist-700">
                <strong>Insight:</strong> Regular tracking helps you notice patterns in your nervous system regulation and energy cycles.
                Use this data to inform conversations with your facilitator.
              </p>
            </div>
          </div>
        )}

        {coreBeliefsAssessment && (
          <div className="bg-white rounded-2xl shadow-lg border border-sand-200 p-8 mb-8">
            <h3 className="text-2xl font-serif font-medium text-forest-900 mb-6 flex items-center">
              <Brain className="mr-3 text-eucalyptus-600" size={28} />
              Your Core Beliefs Dual-Map
            </h3>
            <p className="text-sm text-mist-600 mb-6">
              A visual representation of your protective strategies and adaptive inner truths
            </p>

            <div className="grid md:grid-cols-2 gap-8 mb-6">
              <div className="bg-amber-50 rounded-lg p-6 border border-amber-200">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="text-amber-700" size={24} />
                  <h4 className="font-semibold text-forest-900 text-lg">Protective Beliefs</h4>
                </div>
                <p className="text-sm text-mist-700 mb-4">
                  Survival strategies learned from early experiences
                </p>
                <div className="space-y-3">
                  {Object.entries(coreBeliefsAssessment.protective_scores).map(([key, value]) => (
                    <div key={key}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-forest-900 capitalize">{key}</span>
                        <span className="text-sm font-bold text-amber-700">{value.toFixed(1)}</span>
                      </div>
                      <div className="w-full h-2 bg-amber-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-500 rounded-full transition-all duration-500"
                          style={{ width: `${(value / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-eucalyptus-50 rounded-lg p-6 border border-eucalyptus-200">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="text-eucalyptus-700" size={24} />
                  <h4 className="font-semibold text-forest-900 text-lg">Adaptive Beliefs</h4>
                </div>
                <p className="text-sm text-mist-700 mb-4">
                  Inner truths and resilience capacities
                </p>
                <div className="space-y-3">
                  {Object.entries(coreBeliefsAssessment.adaptive_scores).map(([key, value]) => (
                    <div key={key}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-forest-900 capitalize">{key}</span>
                        <span className="text-sm font-bold text-eucalyptus-700">{value.toFixed(1)}</span>
                      </div>
                      <div className="w-full h-2 bg-eucalyptus-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-eucalyptus-500 rounded-full transition-all duration-500"
                          style={{ width: `${(value / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-mist-50 rounded-lg p-4">
              <p className="text-sm text-mist-700">
                <strong>Understanding Your Map:</strong> Higher protective scores show which survival strategies are most active.
                Higher adaptive scores reveal your existing strengths and inner resources. Both are valuable information for your healing journey.
              </p>
            </div>

            <button
              onClick={() => onNavigate(`id-core-belief-results?id=${coreBeliefsAssessment.id}`)}
              className="mt-6 w-full bg-eucalyptus-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-eucalyptus-700 transition-all"
            >
              View Full Assessment Details
            </button>
          </div>
        )}

        {profile?.has_premium_access && (
          <div className="bg-gradient-to-r from-green-700 to-emerald-700 text-white p-6 rounded-lg shadow-md mb-8">
            <div className="flex items-center mb-3">
              <Award className="mr-2" size={24} />
              <h3 className="font-semibold text-lg">Premium Member</h3>
            </div>
            <p className="mb-4">
              You have full access to all 30-day challenges and premium content.
            </p>
            <button
              onClick={() => onNavigate('challenges')}
              className="bg-white text-green-700 px-4 py-2 rounded-md hover:bg-gray-100 transition-colors font-medium"
            >
              View Challenges
            </button>
          </div>
        )}

        {!profile?.has_premium_access && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
            <div className="flex items-center mb-3">
              <Award className="mr-2 text-amber-600" size={24} />
              <h3 className="font-semibold text-gray-900 text-lg">Unlock Premium Access</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Get access to our comprehensive 30-day integration challenges with daily prompts,
              exercises, and guided practices.
            </p>
            <button
              onClick={() => onNavigate('challenges')}
              className="bg-green-700 text-white px-4 py-2 rounded-md hover:bg-green-800 transition-colors font-medium"
            >
              Learn More
            </button>
          </div>
        )}

        {journalEntries.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <FileText className="mr-2 text-eucalyptus-700" size={20} />
              Recent Integration Reflections
            </h3>
            <div className="space-y-3">
              {journalEntries.map((entry) => (
                <div key={entry.id} className="border-l-4 border-eucalyptus-400 pl-4 py-2 bg-eucalyptus-50 rounded-r">
                  <div className="flex items-start justify-between mb-1">
                    <span className="inline-block px-2 py-1 text-xs font-medium bg-eucalyptus-100 text-eucalyptus-800 rounded">
                      {entry.framework}
                    </span>
                    <span className="text-xs text-mist-600">
                      {new Date(entry.updated_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-forest-900 font-medium mb-1 line-clamp-2">
                    {entry.prompt_text}
                  </p>
                  <p className="text-sm text-mist-700 line-clamp-2">
                    {entry.response}
                  </p>
                </div>
              ))}
            </div>
            <button
              onClick={() => onNavigate('integration-cards')}
              className="mt-4 text-eucalyptus-700 hover:text-eucalyptus-800 text-sm font-medium"
            >
              View all reflections →
            </button>
          </div>
        )}

        {dailyPromptResponses.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <BookOpen className="mr-2 text-blue-700" size={20} />
              Recent Daily Prompts
            </h3>
            <div className="space-y-3">
              {dailyPromptResponses.map((response) => (
                <div key={response.id} className="border-l-4 border-blue-400 pl-4 py-2 bg-blue-50 rounded-r">
                  <div className="flex items-start justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                        {response.day_of_week}
                      </span>
                      <span className="text-xs text-gray-600">
                        {response.category}
                      </span>
                    </div>
                    <span className="text-xs text-mist-600">
                      {new Date(response.updated_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-forest-900 font-medium mb-1 line-clamp-2">
                    {response.prompt_text}
                  </p>
                  <p className="text-sm text-mist-700 line-clamp-2">
                    {response.response}
                  </p>
                </div>
              ))}
            </div>
            <button
              onClick={() => onNavigate('daily-prompts')}
              className="mt-4 text-blue-700 hover:text-blue-800 text-sm font-medium"
            >
              View all daily prompts →
            </button>
          </div>
        )}

        {goalResponses.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Target className="mr-2 text-eucalyptus-700" size={20} />
              Your Goals
            </h3>
            <div className="space-y-3">
              {goalResponses.map((goal) => (
                <div key={goal.id} className="border-l-4 border-eucalyptus-400 pl-4 py-2 bg-eucalyptus-50 rounded-r">
                  <div className="flex items-start justify-between mb-1">
                    <span className="inline-block px-2 py-1 text-xs font-medium bg-eucalyptus-100 text-eucalyptus-800 rounded capitalize">
                      {goal.timeframe}
                    </span>
                    <span className="text-xs text-mist-600">
                      {new Date(goal.updated_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-forest-900 font-medium mb-1 line-clamp-2">
                    {goal.prompt_text}
                  </p>
                  <p className="text-sm text-mist-700 line-clamp-2">
                    {goal.response}
                  </p>
                </div>
              ))}
            </div>
            <button
              onClick={() => onNavigate('goals')}
              className="mt-4 text-eucalyptus-700 hover:text-eucalyptus-800 text-sm font-medium"
            >
              View all goals →
            </button>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg border border-sand-200 p-6 mb-8">
          <h3 className="font-semibold text-forest-900 mb-4 flex items-center">
            <MessageSquare className="mr-2 text-eucalyptus-700" size={20} />
            Notes for Your Facilitator
          </h3>
          <p className="text-sm text-mist-600 mb-4">
            Share private notes, questions, or reflections with your facilitator. These are completely confidential and separate from your mood journal.
          </p>

          <div className="space-y-4 mb-4">
            <div>
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                rows={4}
                placeholder="I've been reflecting on... I'd like to discuss... I noticed that..."
                className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 bg-slate-50"
              />
            </div>
            <button
              onClick={handleSubmitNote}
              disabled={submittingNote || !newNote.trim()}
              className="flex items-center gap-2 px-6 py-3 bg-eucalyptus-600 text-white rounded-lg font-medium hover:bg-eucalyptus-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={18} />
              {submittingNote ? 'Sending...' : 'Send to Facilitator'}
            </button>
          </div>

          {clientNotes.length > 0 && (
            <div className="border-t border-sand-200 pt-4">
              <h4 className="text-sm font-medium text-forest-900 mb-3">Your Previous Notes</h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {clientNotes.map((note) => (
                  <div key={note.id} className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-xs text-mist-600">
                        {new Date(note.created_at).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                      {note.is_read && (
                        <span className="text-xs text-eucalyptus-700 font-medium flex items-center gap-1">
                          <CheckCircle size={12} />
                          Read by facilitator
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-forest-900">{note.note_text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Calendar className="mr-2 text-blue-700" size={20} />
              Upcoming Sessions
            </h3>
            {upcomingBookings.length > 0 ? (
              <div className="space-y-3">
                {upcomingBookings.map((booking) => (
                  <div key={booking.id} className="border-l-4 border-blue-500 pl-3 py-2">
                    <p className="font-medium text-gray-900">
                      {booking.session_type === '1on1' ? '1:1 Integration Session' : 'Group Session'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {new Date(booking.scheduled_at).toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 text-sm">No upcoming sessions scheduled.</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <BookOpen className="mr-2 text-green-700" size={20} />
              Quick Resources
            </h3>
            <div className="space-y-3">
              <button
                onClick={() => onNavigate('education')}
                className="block w-full text-left p-3 border border-gray-200 rounded-md hover:bg-stone-50 transition-colors"
              >
                <p className="font-medium text-gray-900 text-sm">FAQ</p>
                <p className="text-xs text-gray-600">Navigating the journey: Common questions answered</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    </ToolAccessWrapper>
  );
}
