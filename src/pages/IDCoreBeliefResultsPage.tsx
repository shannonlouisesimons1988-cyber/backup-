import { useEffect, useState } from 'react';
import { Heart, Shield, Sparkles, ArrowRight, Home } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { BackButton } from '../components/BackButton';

interface Props {
  onNavigate: (page: string) => void;
}

interface Assessment {
  id: string;
  protective_scores: {
    clinging: number;
    hiding: number;
    achieving: number;
    pleasing: number;
    perfecting: number;
  };
  adaptive_scores: {
    valuable: number;
    safe: number;
    capable: number;
    author: number;
    human: number;
  };
  completed_at: string;
}

const protectiveNarratives = {
  clinging: {
    clinical: "Abandonment",
    reframed: "I must cling to connections to survive",
    description: "Your nervous system learned to stay hypervigilant about relationships because disconnection once felt life-threatening."
  },
  hiding: {
    clinical: "Defectiveness",
    reframed: "I must hide my true self to be accepted",
    description: "You learned to protect vulnerable parts of yourself by keeping them hidden, believing that being seen fully was dangerous."
  },
  achieving: {
    clinical: "Failure",
    reframed: "I must constantly achieve to prove my worth",
    description: "Your worth became tied to accomplishments as a way to secure love and belonging when simply being wasn't enough."
  },
  pleasing: {
    clinical: "Subjugation",
    reframed: "I must please others to avoid rejection",
    description: "You learned to prioritize others' needs over your own because expressing your truth once had painful consequences."
  },
  perfecting: {
    clinical: "Unrelenting Standards",
    reframed: "I must be perfect to be safe",
    description: "Perfection became a strategy to control an unpredictable world and avoid criticism or shame."
  }
};

const adaptiveNarratives = {
  valuable: {
    clinical: "Self-Worth",
    reframed: "I am inherently valuable",
    wisdom: "You carry the truth that your worth is not conditional on performance, appearance, or others' approval."
  },
  safe: {
    clinical: "Secure Attachment",
    reframed: "I am safe in connection",
    wisdom: "You have the capacity to trust that healthy relationships can weather storms and that you won't be abandoned for being human."
  },
  capable: {
    clinical: "Self-Efficacy",
    reframed: "I am capable of navigating life",
    wisdom: "You trust your ability to handle challenges, learn from mistakes, and adapt to change with resilience."
  },
  author: {
    clinical: "Self-Directedness",
    reframed: "I am the author of my own path",
    wisdom: "You have reclaimed your right to make choices aligned with your values, honoring your authentic self."
  },
  human: {
    clinical: "Self-Compassion",
    reframed: "I am worthy of compassion",
    wisdom: "You can hold yourself with the same kindness you offer others, accepting imperfection as part of being beautifully human."
  }
};

export function IDCoreBeliefResultsPage({ onNavigate }: Props) {
  const { user } = useAuth();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadAssessment();
  }, []);

  const loadAssessment = async () => {
    try {
      // For logged-in users, prioritize database over sessionStorage
      if (user) {
        const urlParams = new URLSearchParams(window.location.search);
        const assessmentId = urlParams.get('id');

        let query = supabase
          .from('core_beliefs_assessments')
          .select('*')
          .eq('user_id', user.id);

        if (assessmentId) {
          query = query.eq('id', assessmentId);
        } else {
          query = query.order('completed_at', { ascending: false }).limit(1);
        }

        const { data, error } = await query.maybeSingle();

        if (error) throw error;

        if (data) {
          setAssessment(data);
          // Clear sessionStorage after successfully loading from database
          sessionStorage.removeItem('id_core_beliefs_results');
          sessionStorage.removeItem('id_core_beliefs_progress');
          setLoading(false);
          return;
        }
      }

      // For non-logged-in users or if database query failed, try sessionStorage
      const sessionData = sessionStorage.getItem('id_core_beliefs_results');
      if (sessionData) {
        try {
          const parsed = JSON.parse(sessionData);
          setAssessment({
            id: 'session',
            protective_scores: parsed.protective_scores,
            adaptive_scores: parsed.adaptive_scores,
            completed_at: parsed.completed_at,
          });
          setLoading(false);
          return;
        } catch (e) {
          console.error('Error parsing session results:', e);
        }
      }

      // No results found
      setLoading(false);
    } catch (err) {
      console.error('Error loading assessment:', err);
      setError('Unable to load assessment results. Please try again or contact support.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-eucalyptus-50 to-mist-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-eucalyptus-200 border-t-eucalyptus-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-mist-600">Loading your results...</p>
        </div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-eucalyptus-50 to-mist-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          {error ? (
            <>
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-mist-900 mb-2">Unable to Load Results</h2>
              <p className="text-mist-600 mb-6">{error}</p>
              <button
                onClick={() => onNavigate('id-core-beliefs')}
                className="px-6 py-3 bg-eucalyptus-600 text-white rounded-xl hover:bg-eucalyptus-700 transition-colors"
              >
                Retake Assessment
              </button>
            </>
          ) : (
            <>
              <Heart className="w-16 h-16 text-mist-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-mist-900 mb-2">No Assessment Found</h2>
              <p className="text-mist-600 mb-6">Complete the I.D. Core Beliefs quiz to see your results.</p>
              <button
                onClick={() => onNavigate('id-core-beliefs')}
                className="px-6 py-3 bg-eucalyptus-600 text-white rounded-xl hover:bg-eucalyptus-700 transition-colors"
              >
                Take Assessment
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  const topProtective = Object.entries(assessment.protective_scores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5) as [keyof typeof protectiveNarratives, number][];

  const topAdaptive = Object.entries(assessment.adaptive_scores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5) as [keyof typeof adaptiveNarratives, number][];

  const maxProtective = Math.max(...Object.values(assessment.protective_scores));
  const maxAdaptive = Math.max(...Object.values(assessment.adaptive_scores));

  return (
    <div className="min-h-screen bg-gradient-to-br from-eucalyptus-50 via-white to-mist-50 pb-16">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-12 mt-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <Shield className="w-10 h-10 text-eucalyptus-600" />
            <Heart className="w-10 h-10 text-eucalyptus-600" />
            <Sparkles className="w-10 h-10 text-eucalyptus-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-mist-900 mb-4">
            Your Internal Map is Ready
          </h1>
          <p className="text-lg text-mist-700 max-w-2xl mx-auto leading-relaxed">
            We have identified your <span className="font-semibold text-amber-700">top 5 Protective Narratives</span> (the stories your brain created to keep you safe) and your <span className="font-semibold text-eucalyptus-700">top 5 Adaptive Truths</span> (your inherent resilience).
          </p>
        </div>

        {/* Section A: Protective Beliefs */}
        <div className="bg-white rounded-2xl shadow-lg border border-mist-200 p-8 md:p-10 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-8 h-8 text-amber-600" />
            <div>
              <h2 className="text-2xl font-bold text-mist-900">Your Top 5 Protective Narratives</h2>
              <p className="text-sm text-mist-600">The Survival Stories</p>
            </div>
          </div>

          <p className="text-mist-700 mb-8 leading-relaxed">
            These protective beliefs were once adaptive strategies that helped you survive difficult experiences.
            They are not character flaws—they are evidence of your brain's incredible capacity to protect you.
          </p>

          <div className="space-y-6">
            {topProtective.map(([key, score], index) => {
              const narrative = protectiveNarratives[key];
              const percentage = maxProtective > 0 ? (score / maxProtective) * 100 : 0;

              return (
                <div key={key} className="border-l-4 border-amber-400 pl-6 py-2">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg font-bold text-amber-600">#{index + 1}</span>
                        <h3 className="text-lg font-bold text-mist-900">
                          {narrative.reframed}
                        </h3>
                      </div>
                      <p className="text-sm text-mist-600 italic mb-3">
                        {narrative.description}
                      </p>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-2xl font-bold text-amber-600">{score}</div>
                      <div className="text-xs text-mist-500">out of 20</div>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-mist-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-1000 ease-out"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section B: Adaptive Beliefs */}
        <div className="bg-white rounded-2xl shadow-lg border border-mist-200 p-8 md:p-10 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <Sparkles className="w-8 h-8 text-eucalyptus-600" />
            <div>
              <h2 className="text-2xl font-bold text-mist-900">Your Top 5 Adaptive Truths</h2>
              <p className="text-sm text-mist-600">The Inner Wisdom</p>
            </div>
          </div>

          <p className="text-mist-700 mb-8 leading-relaxed">
            These adaptive beliefs reflect your inherent resilience and the truths you've cultivated through
            healing and growth. They are your compass for value-based living.
          </p>

          <div className="space-y-6">
            {topAdaptive.map(([key, score], index) => {
              const narrative = adaptiveNarratives[key];
              const percentage = maxAdaptive > 0 ? (score / maxAdaptive) * 100 : 0;

              return (
                <div key={key} className="border-l-4 border-eucalyptus-400 pl-6 py-2">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg font-bold text-eucalyptus-600">#{index + 1}</span>
                        <h3 className="text-lg font-bold text-mist-900">
                          {narrative.reframed}
                        </h3>
                      </div>
                      <p className="text-sm text-mist-600 italic mb-3">
                        {narrative.wisdom}
                      </p>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-2xl font-bold text-eucalyptus-600">{score}</div>
                      <div className="text-xs text-mist-500">out of 20</div>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-mist-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-eucalyptus-400 to-eucalyptus-600 transition-all duration-1000 ease-out"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section C: Integration */}
        <div className="bg-gradient-to-br from-eucalyptus-600 to-eucalyptus-700 rounded-2xl shadow-lg p-8 md:p-10 text-white mb-8">
          <div className="flex items-center gap-3 mb-6">
            <Heart className="w-8 h-8" />
            <h2 className="text-2xl font-bold">Integration for Value-Based Living</h2>
          </div>

          <p className="text-eucalyptus-50 mb-8 leading-relaxed text-lg">
            Trauma-informed care isn't about deleting your protective beliefs; it's about noticing them and choosing to lead with your truths.
          </p>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 mb-6">
            <p className="text-lg leading-relaxed">
              When you feel the urge to{' '}
              <span className="text-amber-200 font-bold">
                "{protectiveNarratives[topProtective[0][0]].reframed.toLowerCase()}"
              </span>
              ,{' '}
              can you breathe and lean into{' '}
              <span className="text-eucalyptus-100 font-bold">
                "{adaptiveNarratives[topAdaptive[0][0]].reframed.toLowerCase()}"
              </span>
              ?
            </p>
          </div>

          <div className="text-sm text-eucalyptus-100 leading-relaxed">
            <p>
              This isn't about eliminating protective beliefs—it's about expanding your capacity to choose.
              Both your protection and your wisdom have value.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {user ? (
            <button
              onClick={() => onNavigate('hub')}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-mist-300 rounded-xl text-mist-700 font-medium hover:bg-mist-50 transition-all"
            >
              <Home className="w-5 h-5" />
              Return to My Hub
            </button>
          ) : (
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-mist-300 rounded-xl text-mist-700 font-medium hover:bg-mist-50 transition-all"
            >
              <Home className="w-5 h-5" />
              Return Home
            </button>
          )}

          <button
            onClick={() => onNavigate('integration')}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-eucalyptus-600 to-eucalyptus-700 rounded-xl text-white font-medium hover:shadow-lg transition-all"
          >
            <ArrowRight className="w-5 h-5" />
            Explore Integration Tools
          </button>
        </div>

        <div className="mt-12 text-center text-sm text-mist-600">
          <p>Assessment completed on {new Date(assessment.completed_at).toLocaleDateString()}</p>
          {user ? (
            <p className="mt-2">Your results are private and stored securely in My Hub.</p>
          ) : (
            <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4 max-w-2xl mx-auto">
              <p className="text-amber-800 font-medium mb-2">Results are temporary</p>
              <p className="text-amber-700 text-sm">
                Create an account or log in to save your results permanently and access them anytime in My Hub.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
