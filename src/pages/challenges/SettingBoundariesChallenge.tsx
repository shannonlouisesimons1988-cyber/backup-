import { Shield, Calendar, CheckCircle2, ArrowLeft, Brain, Heart, Users, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { BackButton } from '../../components/BackButton';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';

interface SettingBoundariesChallengeProps {
  onNavigate?: (page: string) => void;
}

interface DailyPractice {
  day: number;
  category: 'Mind' | 'Body' | 'Spirit' | 'Community';
  practice: string;
}

const dailyPractices: DailyPractice[] = [
  { day: 1, category: 'Mind', practice: 'Journal about a recent situation where you felt your boundaries were crossed.' },
  { day: 2, category: 'Body', practice: 'Practice a "safe space" visualization. Imagine a place where you feel completely safe and protected, and breathe into that feeling.' },
  { day: 3, category: 'Spirit', practice: 'Write a short, powerful affirmation about your worth, such as, "My needs are valid."' },
  { day: 4, category: 'Community', practice: 'Politely decline a small invitation or request.' },
  { day: 5, category: 'Mind', practice: 'Write down one thing you will do for yourself today that is a "yes" to your needs.' },
  { day: 6, category: 'Body', practice: 'Do some gentle stretches to feel a sense of your physical space and the boundaries of your own body.' },
  { day: 7, category: 'Spirit', practice: 'In your journal, write about what a healthy relationship with boundaries looks like to you.' },
  { day: 8, category: 'Mind', practice: 'Write down a list of your top three priorities for the week.' },
  { day: 9, category: 'Body', practice: 'Take a mindful walk and practice holding your head high and your shoulders back, embodying confidence.' },
  { day: 10, category: 'Community', practice: 'Practice saying "No, but thank you" in a low-stakes situation.' },
  { day: 11, category: 'Mind', practice: 'Write down a fear you have about setting boundaries. Then, write a compassionate response to that fear.' },
  { day: 12, category: 'Body', practice: 'Practice taking up physical space. Stand with your feet planted, arms wide.' },
  { day: 13, category: 'Community', practice: 'Practice a brief conversation with a friend about a small boundary you need to set with them.' },
  { day: 14, category: 'Spirit', practice: 'Reflect on how honoring your boundaries is an act of self-respect.' },
  { day: 15, category: 'Mind', practice: 'Role-play in your mind a difficult conversation where you need to set a boundary.' },
  { day: 16, category: 'Body', practice: 'Do a 5-minute yoga routine that focuses on powerful poses.' },
  { day: 17, category: 'Community', practice: 'Be an active listener in a conversation, without offering advice, to feel what it\'s like to simply hold space.' },
  { day: 18, category: 'Mind', practice: 'Write down a script for a boundary you need to set.' },
  { day: 19, category: 'Body', practice: 'Take a warm shower and visualise yourself as being cleansed of any emotional burdens.' },
  { day: 20, category: 'Community', practice: 'Tell a trusted friend about a recent boundary you set.' },
  { day: 21, category: 'Mind', practice: 'Rehearse your boundary script from Day 18.' },
  { day: 22, category: 'Body', practice: 'Take a deep breath before you respond to a request.' },
  { day: 23, category: 'Community', practice: 'Set a clear, small boundary with a loved one.' },
  { day: 24, category: 'Spirit', practice: 'Meditate on the idea of your personal energy.' },
  { day: 25, category: 'Mind', practice: 'Acknowledge one situation where you are proud you maintained a boundary.' },
  { day: 26, category: 'Body', practice: 'Practice a grounding exercise to feel anchored when you feel challenged.' },
  { day: 27, category: 'Community', practice: 'Thank someone who respects your boundaries.' },
  { day: 28, category: 'Spirit', practice: 'Journal about how honoring your boundaries is a gift to yourself.' },
  { day: 29, category: 'Mind', practice: 'Write a list of your top three needs.' },
  { day: 30, category: 'Body', practice: 'Reflect on how far you\'ve come and celebrate your commitment to honoring your boundaries.' },
];

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Mind': return <Brain size={18} />;
    case 'Body': return <Heart size={18} />;
    case 'Community': return <Users size={18} />;
    case 'Spirit': return <Sparkles size={18} />;
    default: return <CheckCircle2 size={18} />;
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Mind': return 'bg-teal-100 text-teal-700 border-teal-200';
    case 'Body': return 'bg-cyan-100 text-cyan-700 border-cyan-200';
    case 'Community': return 'bg-rose-100 text-rose-700 border-rose-200';
    case 'Spirit': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    default: return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

export function SettingBoundariesChallenge({ onNavigate }: SettingBoundariesChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay } = useChallengeProgress('setting-boundaries', 'Setting Boundaries Challenge');


  if (showChallenge) {
    return (
      <ChallengeAccessWrapper challengeId="setting-boundaries" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-emerald-50 to-white min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <button
            onClick={() => setShowChallenge(false)}
            className="flex items-center text-emerald-700 hover:text-emerald-900 mb-8 transition-colors"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Overview
          </button>

          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full mb-6">
              <Shield className="text-white" size={40} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              30-Day Setting Boundaries Journey
            </h1>
            <div className="bg-gradient-to-r from-emerald-100 to-teal-100 rounded-lg border border-emerald-200 p-6 max-w-3xl mx-auto mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Mission</h2>
              <p className="text-gray-700 leading-relaxed">
                To learn to say "no" with confidence and create personal boundaries that honor your needs and protect your energy.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-emerald-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Phase 1: Recognizing Your Limits (Days 1–10)</h2>
              <p className="text-gray-700 mb-6">Begin by understanding where your boundaries need strengthening.</p>
              <div className="space-y-4">
                {dailyPractices.slice(0, 10).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <button
                        onClick={() => toggleDay(practice.day)}
                        className="mt-1 flex-shrink-0"
                      >
                        <CheckCircle2
                          size={24}
                          className={completedDays.has(practice.day) ? 'text-green-600 fill-green-600' : 'text-gray-400'}
                        />
                      </button>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-bold text-gray-900">Day {practice.day}</span>
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(practice.category)}`}>
                            {getCategoryIcon(practice.category)}
                            {practice.category}
                          </span>
                        </div>
                        <p className="text-gray-700">{practice.practice}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-emerald-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Phase 2: Asserting Your Needs (Days 11–20)</h2>
              <p className="text-gray-700 mb-6">Practice communicating your boundaries with confidence and clarity.</p>
              <div className="space-y-4">
                {dailyPractices.slice(10, 20).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <button
                        onClick={() => toggleDay(practice.day)}
                        className="mt-1 flex-shrink-0"
                      >
                        <CheckCircle2
                          size={24}
                          className={completedDays.has(practice.day) ? 'text-green-600 fill-green-600' : 'text-gray-400'}
                        />
                      </button>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-bold text-gray-900">Day {practice.day}</span>
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(practice.category)}`}>
                            {getCategoryIcon(practice.category)}
                            {practice.category}
                          </span>
                        </div>
                        <p className="text-gray-700">{practice.practice}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-emerald-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Phase 3: Maintaining Boundaries (Days 21–30)</h2>
              <p className="text-gray-700 mb-6">Strengthen your commitment to honoring your needs long-term.</p>
              <div className="space-y-4">
                {dailyPractices.slice(20, 30).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <button
                        onClick={() => toggleDay(practice.day)}
                        className="mt-1 flex-shrink-0"
                      >
                        <CheckCircle2
                          size={24}
                          className={completedDays.has(practice.day) ? 'text-green-600 fill-green-600' : 'text-gray-400'}
                        />
                      </button>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-bold text-gray-900">Day {practice.day}</span>
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(practice.category)}`}>
                            {getCategoryIcon(practice.category)}
                            {practice.category}
                          </span>
                        </div>
                        <p className="text-gray-700">{practice.practice}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-lg shadow-lg p-8 text-center">
              <h2 className="text-2xl font-bold mb-3">
                Progress: {completedDays.size} of 30 Days Complete
              </h2>
              <div className="w-full bg-emerald-400 rounded-full h-3 mb-4">
                <div
                  className="bg-white h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(completedDays.size / 30) * 100}%` }}
                ></div>
              </div>
              <p className="text-emerald-50">
                Keep going! Each day you practice setting boundaries, you strengthen your ability to honor your needs.
              </p>
            </div>
          </div>
        </div>
      </div>
      </ChallengeAccessWrapper>
    );
  }

  return (
    <ChallengeAccessWrapper challengeId="setting-boundaries" onNavigate={onNavigate}>
    <div className="bg-gradient-to-b from-emerald-50 to-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full mb-6">
            <Shield className="text-white" size={40} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Setting Boundaries Challenge
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            30 days to learn to say "no" with confidence and create boundaries that honor your needs
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-emerald-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              Setting boundaries is essential for protecting your energy and honoring your needs. This challenge guides you through recognizing your limits, asserting your needs, and maintaining boundaries with compassion and strength.
            </p>
            <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">What You'll Gain</h3>
            <div className="space-y-3">
              <div className="flex items-start">
                <CheckCircle2 className="text-emerald-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Tools to recognise when your boundaries are being crossed</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-emerald-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Confidence to say "no" without guilt</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-emerald-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Strategies for communicating boundaries clearly</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-emerald-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">A stronger sense of self-worth and self-respect</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-emerald-100 to-teal-100 rounded-lg border border-emerald-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-emerald-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">Course Structure</h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              Each day includes one small practice designed to help you build confidence in setting and maintaining boundaries.
            </p>
            <div className="bg-white rounded-lg p-6 mt-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Phase 1: Recognizing Your Limits (Days 1–10)</h3>
                <p className="text-gray-700 text-sm">Understanding where your boundaries need strengthening</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Phase 2: Asserting Your Needs (Days 11–20)</h3>
                <p className="text-gray-700 text-sm">Communicating your boundaries with confidence and clarity</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Phase 3: Maintaining Boundaries (Days 21–30)</h3>
                <p className="text-gray-700 text-sm">Strengthening your commitment to honoring your needs long-term</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Who This Is For</h2>
            <div className="space-y-3 text-gray-700">
              <p>✓ Anyone who struggles to say "no" without guilt</p>
              <p>✓ People who feel drained by constantly putting others first</p>
              <p>✓ Those recovering from relationships where their needs weren't valued</p>
              <p>✓ Anyone wanting to protect their energy and honor their worth</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg border border-emerald-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">What Makes This Challenge Different</h2>
            <p className="text-gray-700 text-center text-lg">
              Unlike generic assertiveness programs, this challenge is trauma-informed, compassionate, and specifically designed to help you honor your needs without sacrificing relationships.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-emerald-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">What's Inside: A Sneak Peek</h2>
            <p className="text-gray-700 text-center mb-8 max-w-2xl mx-auto">
              Here's a preview of the first few activities to give you a feel for the journey ahead:
            </p>
            <div className="space-y-4 max-w-3xl mx-auto">
              {dailyPractices.slice(0, 3).map((practice, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 border-2 border-emerald-200 hover:border-emerald-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getCategoryColor(practice.category)}`}>
                      {getCategoryIcon(practice.category)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-emerald-700">Day {practice.day}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(practice.category)}`}>
                          {practice.category}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm leading-relaxed">{practice.practice}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-center text-gray-700 mt-8 italic">
              ...and 27 more days of carefully designed practices to support your integration
            </p>
          </div>

          <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Honor Your Needs?
            </h2>
            <p className="text-lg text-emerald-50 mb-6">
              Learn to set boundaries with confidence and protect your precious energy.
            </p>
            <div className="flex justify-center">
              <button
                onClick={() => setShowChallenge(true)}
                className="bg-white text-emerald-700 font-semibold px-8 py-3 rounded-lg hover:bg-emerald-50 transition-colors"
              >
                Start Challenge
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    </ChallengeAccessWrapper>
  );
}
