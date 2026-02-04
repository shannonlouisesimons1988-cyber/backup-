import { useEffect, useState } from 'react';
import { Target, Heart, Brain, Compass, ArrowRight, Lock, Clock, Sparkles, Zap } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { PurchaseButton } from '../components/PurchaseButton';

interface ChallengesPageProps {
  onNavigate?: (page: string) => void;
}

interface ChallengeAccess {
  challenge_id: string;
  days_remaining: number;
  has_access: boolean;
}

export function ChallengesPage({ onNavigate }: ChallengesPageProps = {}) {
  const { user } = useAuth();
  const [challengeAccess, setChallengeAccess] = useState<Record<string, ChallengeAccess>>({});

  const challenges = [
    { id: 'self-compassion', name: 'Self-Compassion Challenge', color: 'from-rose-500 to-pink-500' },
    { id: 'setting-boundaries', name: 'Setting Boundaries Challenge', color: 'from-emerald-500 to-teal-600' },
    { id: 'negative-thinking', name: 'Negative Thinking Challenge', color: 'from-slate-500 to-gray-600' },
    { id: 'gratitude', name: 'Gratitude Challenge', color: 'from-green-500 to-emerald-500' },
    { id: 'social-connection', name: 'Social Connection Challenge', color: 'from-purple-500 to-violet-500' },
    { id: 'knowing-self', name: 'Knowing Self Challenge', color: 'from-teal-500 to-cyan-500' },
    { id: 'motivation', name: 'Motivation Challenge', color: 'from-yellow-500 to-amber-500' },
    { id: 'sleep', name: 'Sleep Challenge', color: 'from-indigo-500 to-blue-500' },
    { id: 'intrusive-thoughts', name: 'Managing Intrusive Thoughts Challenge', color: 'from-slate-500 to-gray-500' },
    { id: 'finding-joy', name: 'Finding Joy Challenge', color: 'from-orange-500 to-red-500' },
    { id: 'hypervigilance', name: 'Hypervigilance Challenge', color: 'from-emerald-500 to-teal-500' },
    { id: 'somatic-reset', name: 'Somatic Reset Challenge', color: 'from-cyan-500 to-blue-500' },
    { id: 'anger-management', name: 'Anger Transformation Challenge', color: 'from-red-500 to-orange-500' },
    { id: 'managing-overwhelm', name: 'Managing Overwhelm After Sessions', color: 'from-slate-500 to-blue-500' },
  ];

  useEffect(() => {
    if (user) {
      loadChallengeAccess();
    }
  }, [user]);

  const loadChallengeAccess = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_challenge_access_view')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;

      const accessMap: Record<string, ChallengeAccess> = {};
      data?.forEach((access) => {
        accessMap[access.challenge_id] = access;
      });

      setChallengeAccess(accessMap);
    } catch (error) {
      console.error('Error loading challenge access:', error);
    }
  };

  const handleChallengeClick = (challengeId: string) => {
    if (onNavigate) {
      onNavigate(`challenge-${challengeId}`);
    }
  };
  return (
    <div className="bg-gradient-to-b from-stone-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        {/* 1. SHORT DESCRIPTION */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Transform Your Integration, One Gentle Step at a Time
          </h1>
          <div className="max-w-3xl mx-auto space-y-4">
            <p className="text-xl text-gray-700 leading-relaxed">
              Healing doesn't end when the session ends — that's where integration truly begins. These 30-day challenges give you the structure and daily momentum to turn insight into lasting change.
            </p>
            <p className="text-lg text-gray-600">
              Each challenge offers small, achievable steps that help you stay connected to your growth and build healthier patterns.
            </p>
          </div>
        </div>

        <div className="space-y-8">
          {/* 2. CHALLENGE OPTIONS */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4 text-center">
              Choose Your Challenge
            </h2>
            <p className="text-gray-700 text-center mb-6 max-w-3xl mx-auto">
              Select a 30-day challenge that resonates with where you are right now.
            </p>

            {user && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 max-w-2xl mx-auto">
                <div className="flex items-start gap-2">
                  <Lock size={18} className="text-blue-700 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-blue-800">
                    <strong>Lock icons</strong> show content available with a paid subscription. Purchase a single challenge or bundle to unlock.
                  </p>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {challenges.map((challenge) => {
                const access = challengeAccess[challenge.id];
                const hasAccess = access?.has_access || false;
                const daysRemaining = access?.days_remaining || 0;

                return (
                  <button
                    key={challenge.id}
                    onClick={() => handleChallengeClick(challenge.id)}
                    className={`group relative bg-gradient-to-r ${challenge.color} text-white rounded-lg p-6 shadow-md hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-left overflow-hidden`}
                  >
                    {!hasAccess && user && (
                      <div className="absolute top-3 right-3">
                        <div className="bg-black/30 backdrop-blur-sm rounded-full p-2">
                          <Lock size={16} />
                        </div>
                      </div>
                    )}

                    {hasAccess && daysRemaining > 0 && (
                      <div className="absolute top-3 right-3">
                        <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 flex items-center gap-1 text-xs font-semibold">
                          <Clock size={12} />
                          {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'} left
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold pr-12">{challenge.name}</h3>
                      <ArrowRight className="opacity-0 group-hover:opacity-100 transition-opacity duration-300" size={20} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. DETAILED INFORMATION */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              What Makes These Challenges Different
            </h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              These aren't generic self-help prompts. They're crafted by a clinician with deep experience in trauma-informed care, mental health nursing, and psychedelic integration.
            </p>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-6 border border-blue-200">
                <div className="flex items-center mb-3">
                  <Heart className="text-blue-700 mr-3" size={24} />
                  <h3 className="text-xl font-semibold text-gray-900">Safe</h3>
                </div>
                <p className="text-gray-700">
                  No pressure, no overwhelm, no "push harder" energy.
                </p>
              </div>

              <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-lg p-6 border border-teal-200">
                <div className="flex items-center mb-3">
                  <Target className="text-teal-700 mr-3" size={24} />
                  <h3 className="text-xl font-semibold text-gray-900">Person-centred</h3>
                </div>
                <p className="text-gray-700">
                  You choose how much or how little you do each day.
                </p>
              </div>

              <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-lg p-6 border border-amber-200">
                <div className="flex items-center mb-3">
                  <Brain className="text-amber-700 mr-3" size={24} />
                  <h3 className="text-xl font-semibold text-gray-900">Evidence-based</h3>
                </div>
                <p className="text-gray-700">
                  Somatic tools, grounding practices, cognitive reframing, and values-based action.
                </p>
              </div>

              <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-lg p-6 border border-rose-200">
                <div className="flex items-center mb-3">
                  <Compass className="text-rose-700 mr-3" size={24} />
                  <h3 className="text-xl font-semibold text-gray-900">Neurodivergent-friendly</h3>
                </div>
                <p className="text-gray-700">
                  Micro-tasks, sensory alternatives, and low-demand options.
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 border border-green-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Each Challenge Includes:</h3>
              <div className="space-y-2">
                <div className="flex items-start">
                  <span className="text-green-700 font-bold mr-3">•</span>
                  <p className="text-gray-700">One small, doable step each day</p>
                </div>
                <div className="flex items-start">
                  <span className="text-green-700 font-bold mr-3">•</span>
                  <p className="text-gray-700">Tools that work in everyday life</p>
                </div>
                <div className="flex items-start">
                  <span className="text-green-700 font-bold mr-3">•</span>
                  <p className="text-gray-700">Grounding practices for nervous system support</p>
                </div>
                <div className="flex items-start">
                  <span className="text-green-700 font-bold mr-3">•</span>
                  <p className="text-gray-700">Progress tracking to build self-trust</p>
                </div>
              </div>
            </div>
          </div>

          {/* 4. PRICING SECTION */}
          <div className="bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 rounded-lg shadow-lg border-2 border-amber-200 p-8 md:p-12">
            <div className="text-center mb-8">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Unlock Your Transformation Journey
              </h2>
              <p className="text-lg text-gray-700 max-w-2xl mx-auto">
                Choose the option that best supports your integration journey
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              <div className="bg-white rounded-xl shadow-md border-2 border-gray-200 p-8 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold text-gray-900">Single Challenge</h3>
                  <Sparkles className="text-amber-600" size={32} />
                </div>
                <div className="mb-6">
                  <div className="flex items-baseline">
                    <span className="text-4xl font-bold text-gray-900">$15 AUD</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">30 days of guided practices</p>
                </div>
                <ul className="space-y-3 mb-8 flex-grow">
                  <li className="flex items-start">
                    <span className="text-green-600 mr-2">✓</span>
                    <span className="text-gray-700">One 30-day challenge of your choice</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-600 mr-2">✓</span>
                    <span className="text-gray-700">Daily guided practices</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-600 mr-2">✓</span>
                    <span className="text-gray-700">Trauma-informed tools</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-600 mr-2">✓</span>
                    <span className="text-gray-700">Progress tracking</span>
                  </li>
                </ul>
                <PurchaseButton
                  productType="challenge"
                  amount={1500}
                  buttonText="Unlock Single Challenge"
                  variant="outline"
                  size="lg"
                  className="w-full"
                  successUrl={`${window.location.origin}/challenges?success=true`}
                  cancelUrl={`${window.location.origin}/challenges?canceled=true`}
                />
              </div>

              <div className="bg-gradient-to-br from-amber-600 to-orange-600 text-white rounded-xl shadow-xl border-2 border-amber-400 p-8 flex flex-col relative overflow-hidden">
                <div className="absolute top-4 right-4 bg-white text-amber-600 px-3 py-1 rounded-full text-sm font-bold">
                  BEST VALUE
                </div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold">10-Challenge Bundle</h3>
                  <Zap size={32} />
                </div>
                <div className="mb-6">
                  <div className="flex items-baseline">
                    <span className="text-4xl font-bold">$120 AUD</span>
                  </div>
                  <p className="text-sm text-amber-100 mt-1">Save $30 • Just $12 per challenge</p>
                </div>
                <ul className="space-y-3 mb-8 flex-grow">
                  <li className="flex items-start">
                    <span className="text-white mr-2">✓</span>
                    <span>Access to 10 different challenges</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-white mr-2">✓</span>
                    <span>Mix and match based on your needs</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-white mr-2">✓</span>
                    <span>All trauma-informed tools</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-white mr-2">✓</span>
                    <span>Complete progress tracking</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-white mr-2">✓</span>
                    <span className="font-semibold">Save 20% vs individual purchases</span>
                  </li>
                </ul>
                <PurchaseButton
                  productType="challenge_bundle"
                  amount={12000}
                  buttonText="Get Challenge Bundle"
                  variant="primary"
                  size="lg"
                  className="w-full bg-white text-amber-600 hover:bg-amber-50"
                  successUrl={`${window.location.origin}/challenges?success=true`}
                  cancelUrl={`${window.location.origin}/challenges?canceled=true`}
                />
              </div>
            </div>

            <p className="text-center text-gray-600 mt-8 text-sm">
              All prices include GST. Secure payment processed by Stripe.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
