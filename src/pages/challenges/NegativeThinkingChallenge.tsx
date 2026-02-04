import { Brain, Calendar, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { BackButton } from '../../components/BackButton';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';
import { EmergencyHelp } from '../../components/EmergencyHelp';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';

interface NegativeThinkingChallengeProps {
  onNavigate?: (page: string) => void;
}

interface DailyPractice {
  day: number;
  category: 'Mind' | 'Body' | 'Community' | 'Spirit';
  practice: string;
}

const dailyPractices: DailyPractice[] = [
  { day: 1, category: 'Mind', practice: 'When you notice negative self-talk, simply write it down in a notebook.' },
  { day: 2, category: 'Body', practice: 'Physically clench and then release your hands to symbolize letting a negative thought go.' },
  { day: 3, category: 'Spirit', practice: 'Write a letter to your inner critic. Tell it you hear it but that you\'re choosing to respond differently.' },
  { day: 4, category: 'Community', practice: 'Listen to a podcast about how others manage negative self-talk.' },
  { day: 5, category: 'Mind', practice: 'Ask yourself, "Is this thought 100% true? What evidence do I have to support it?"' },
  { day: 6, category: 'Body', practice: 'Do a 5-minute exercise that gets your heart rate up, like dancing, to shift your mental state.' },
  { day: 7, category: 'Spirit', practice: 'In your journal, write about a new, more empowering inner voice you\'d like to cultivate.' },
  { day: 8, category: 'Mind', practice: 'Reframe one piece of negative self-talk into a neutral or positive statement.' },
  { day: 9, category: 'Body', practice: 'Place your hands on your stomach and breathe deeply, allowing your belly to soften and relax.' },
  { day: 10, category: 'Community', practice: 'Tell a trusted friend about a time you had negative self-talk, and laugh about how ridiculous it can be.' },
  { day: 11, category: 'Mind', practice: 'Challenge a negative thought by asking, "What would I tell a friend who had this thought?"' },
  { day: 12, category: 'Body', practice: 'Practice a power pose for 2 minutes to embody a sense of confidence.' },
  { day: 13, category: 'Community', practice: 'Acknowledge a moment when a friend or loved one validated your feelings.' },
  { day: 14, category: 'Spirit', practice: 'Meditate on the idea that thoughts are like clouds passing in the sky.' },
  { day: 15, category: 'Mind', practice: 'Write a list of 5 truths about yourself that contradict your negative self-talk.' },
  { day: 16, category: 'Body', practice: 'Take a walk and focus on a new, pleasant sensory experience, like the sun on your skin or the scent of a flower.' },
  { day: 17, category: 'Community', practice: 'Go out of your way to give a genuine compliment to a stranger.' },
  { day: 18, category: 'Mind', practice: 'Write a letter of appreciation to yourself for your strength and resilience.' },
  { day: 19, category: 'Body', practice: 'Do a body scan meditation, sending kindness to any areas of tension.' },
  { day: 20, category: 'Spirit', practice: 'Journal about the insights from your therapy that contradict your negative beliefs.' },
  { day: 21, category: 'Mind', practice: 'Choose a new, positive affirmation to repeat throughout the day.' },
  { day: 22, category: 'Body', practice: 'Engage in a creative activity that allows you to express feelings without judgment.' },
  { day: 23, category: 'Community', practice: 'Have a brief but meaningful conversation with a friend about a shared positive experience.' },
  { day: 24, category: 'Spirit', practice: 'Find a quiet place and simply be present with yourself for 10 minutes.' },
  { day: 25, category: 'Mind', practice: 'Acknowledge a fear and then write down a small, actionable step you can take toward overcoming it.' },
  { day: 26, category: 'Body', practice: 'Practice a 10-minute yoga routine that focuses on opening your chest and heart.' },
  { day: 27, category: 'Community', practice: 'Do something kind for a person you normally have a difficult relationship with.' },
  { day: 28, category: 'Spirit', practice: 'Write a list of things you\'ve learned about yourself on this journey.' },
  { day: 29, category: 'Mind', practice: 'Forgive yourself for any past negative self-talk.' },
  { day: 30, category: 'Body', practice: 'Reflect on how far you\'ve come and celebrate the new, kinder relationship with yourself.' },
];

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Mind': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Body': return 'bg-cyan-100 text-cyan-700 border-cyan-200';
    case 'Community': return 'bg-rose-100 text-rose-700 border-rose-200';
    case 'Spirit': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    default: return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

export function NegativeThinkingChallenge({ onNavigate }: NegativeThinkingChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay } = useChallengeProgress('negative-thinking', 'Negative Thinking Challenge');


  if (showChallenge) {
    return (
      <ChallengeAccessWrapper challengeId="negative-thinking" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen">
        <EmergencyHelp />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <button
              onClick={() => setShowChallenge(false)}
              className="flex items-center text-slate-700 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft size={20} className="mr-2" />
              Back to Overview
            </button>
          </div>

          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-slate-500 to-gray-600 rounded-full mb-6">
              <Brain className="text-white" size={40} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              30-Day Negative Thinking Journey
            </h1>
            <div className="bg-gradient-to-r from-slate-100 to-gray-100 rounded-lg border border-slate-200 p-6 max-w-3xl mx-auto mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Mission</h2>
              <p className="text-gray-700 leading-relaxed">
                To create distance from negative self-talk, challenge its validity, and replace it with a more balanced inner voice.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Phase 1: The Observer Role (Days 1–10)</h2>
              <p className="text-gray-700 mb-6">Begin by simply noticing and creating space from your negative thoughts.</p>
              <div className="space-y-4">
                {dailyPractices.slice(0, 10).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-slate-300'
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
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(practice.category)}`}>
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

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Phase 2: Fact-Checking & Re-framing (Days 11–20)</h2>
              <p className="text-gray-700 mb-6">Challenge the validity of negative thoughts and replace them with balanced perspectives.</p>
              <div className="space-y-4">
                {dailyPractices.slice(10, 20).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-slate-300'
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
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(practice.category)}`}>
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

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Phase 3: Creating a New Inner Dialogue (Days 21–30)</h2>
              <p className="text-gray-700 mb-6">Build a kinder, more compassionate relationship with yourself.</p>
              <div className="space-y-4">
                {dailyPractices.slice(20, 30).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-slate-300'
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
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(practice.category)}`}>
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

            <div className="bg-gradient-to-r from-slate-600 to-gray-700 text-white rounded-lg shadow-lg p-8 text-center">
              <h2 className="text-2xl font-bold mb-3">
                Progress: {completedDays.size} of 30 Days Complete
              </h2>
              <div className="w-full bg-slate-400 rounded-full h-3 mb-4">
                <div
                  className="bg-white h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(completedDays.size / 30) * 100}%` }}
                ></div>
              </div>
              <p className="text-slate-100">
                Keep going! Each day brings you closer to a more balanced, compassionate inner voice.
              </p>
            </div>
          </div>
        </div>
        <EmergencyHelp />
      </div>
      </ChallengeAccessWrapper>
    );
  }

  return (
    <ChallengeAccessWrapper challengeId="negative-thinking" onNavigate={onNavigate}>
    <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen">
      <EmergencyHelp />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-slate-500 to-gray-600 rounded-full mb-6">
            <Brain className="text-white" size={40} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Negative Thinking Challenge
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            30 days to create distance from negative self-talk and build a more balanced inner voice
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              Negative self-talk can be relentless and damaging. This challenge helps you recognise, question, and transform the critical narratives that hold you back. Through cognitive restructuring and compassionate reframing, you'll learn to create distance from harsh inner criticism and cultivate a more balanced, supportive inner voice.
            </p>
            <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">What You'll Gain</h3>
            <div className="space-y-3">
              <div className="flex items-start">
                <CheckCircle2 className="text-slate-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Tools to reduce self-criticism and cultivate kindness</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-slate-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Practices for challenging and reframing negative thoughts</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-slate-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Strategies to embody confidence in mind, body, spirit, and community</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-slate-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">A more balanced, compassionate relationship with yourself</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-slate-100 to-gray-100 rounded-lg border border-slate-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-slate-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">Course Phases</h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              Each day includes one small practice designed to help you shift how you relate to negative thoughts.
            </p>
            <div className="bg-white rounded-lg p-6 mt-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Phase 1: The Observer Role (Days 1–10)</h3>
                <p className="text-gray-700 text-sm">Begin by simply noticing and creating space from your negative thoughts</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Phase 2: Fact-Checking & Re-framing (Days 11–20)</h3>
                <p className="text-gray-700 text-sm">Challenge the validity of negative thoughts and replace them with balanced perspectives</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Phase 3: Creating a New Inner Dialogue (Days 21–30)</h3>
                <p className="text-gray-700 text-sm">Build a kinder, more compassionate relationship with yourself</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Who This Is For</h2>
            <div className="space-y-3 text-gray-700">
              <p>✓ Anyone struggling with harsh inner criticism</p>
              <p>✓ People who want to quiet the negative voice in their head</p>
              <p>✓ Those recovering from trauma and perfectionism</p>
              <p>✓ Anyone seeking a more compassionate relationship with themselves</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">What's Inside: A Sneak Peek</h2>
            <p className="text-gray-700 text-center mb-8 max-w-2xl mx-auto">
              Here's a preview of the first few activities to give you a feel for the journey ahead:
            </p>
            <div className="space-y-4 max-w-3xl mx-auto">
              {dailyPractices.slice(0, 3).map((practice, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl p-6 border-2 border-slate-200 hover:border-slate-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getCategoryColor(practice.category)}`}>
                      <Brain className="text-slate-700" size={20} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-slate-700">Day {practice.day}</span>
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

          <div className="bg-gradient-to-r from-slate-600 to-gray-700 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Silence Your Inner Critic?
            </h2>
            <p className="text-lg text-slate-100 mb-6">
              Transform negative self-talk into a balanced, compassionate inner voice.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={() => setShowChallenge(true)}
                className="bg-white text-slate-700 font-semibold px-8 py-3 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Start Challenge
              </button>
            </div>
          </div>
        </div>
      </div>
      <EmergencyHelp />
    </div>
    </ChallengeAccessWrapper>
  );
}
