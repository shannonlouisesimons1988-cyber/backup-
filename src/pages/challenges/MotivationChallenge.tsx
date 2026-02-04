import { Zap, Calendar, CheckCircle2, ArrowLeft, Brain, Heart, Users, Compass, Leaf } from 'lucide-react';
import { useState } from 'react';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';
import { BackButton } from '../../components/BackButton';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';

interface MotivationChallengeProps {
  onNavigate?: (page: string) => void;
}

interface DailyPractice {
  day: number;
  activity: string;
  focusArea: string;
  goal: string;
  whyItWorks: string;
  tenPercentVersion: string;
}

const dailyPractices: DailyPractice[] = [
  { day: 1, activity: 'Identify the Core Insight', focusArea: 'Mind, Lifestyle', goal: 'Write down 1–3 key insights from your psychedelic experience as simple, positive declarations.', whyItWorks: 'Naming insights strengthens clarity and direction.', tenPercentVersion: 'Write one insight.' },
  { day: 2, activity: '"What Happened to Me?" Reflection', focusArea: 'Mind, Spirit', goal: 'Reflect on a past challenge using the trauma informed question: "What happened to me?"', whyItWorks: 'Shifts from self blame to compassionate understanding.', tenPercentVersion: 'One sentence.' },
  { day: 3, activity: 'Mini Goal Setting', focusArea: 'Mind, Lifestyle', goal: 'Choose one small, achievable action aligned with your insight. Complete it today.', whyItWorks: 'Small wins build self efficacy and momentum.', tenPercentVersion: '2 minute action.' },
  { day: 4, activity: 'Non Judgmental Observation', focusArea: 'Mind, Spirit', goal: 'Spend 5 minutes noticing thoughts and feelings without trying to change them.', whyItWorks: 'Mindfulness reduces reactivity and avoidance.', tenPercentVersion: '1 minute.' },
  { day: 5, activity: 'Creative Expression Check In', focusArea: 'Mind, Spirit', goal: 'Use a creative medium to express your current mood without words.', whyItWorks: 'Creativity accesses emotional material safely.', tenPercentVersion: '30 seconds of expression.' },
  { day: 6, activity: 'Self Compassion Letter', focusArea: 'Mind, Relationships', goal: 'Write a supportive letter to yourself as if you were a trusted friend.', whyItWorks: 'Self compassion reduces shame and increases motivation.', tenPercentVersion: 'One paragraph.' },
  { day: 7, activity: 'Safety Anchor Audit', focusArea: 'Mind, Body', goal: 'Identify 3 grounding objects in your environment. Engage with one for 2 minutes.', whyItWorks: 'Sensory grounding increases emotional safety.', tenPercentVersion: 'Touch one object.' },

  { day: 8, activity: 'Mindful Eating (One Meal)', focusArea: 'Body, Lifestyle', goal: 'Eat one meal slowly and without distraction.', whyItWorks: 'Mindful eating increases presence and reduces autopilot.', tenPercentVersion: 'One mindful bite.' },
  { day: 9, activity: 'Trauma Informed Stretch', focusArea: 'Body', goal: 'Engage in gentle, non straining movement for 5–10 minutes.', whyItWorks: 'Somatic movement reduces tension and increases safety.', tenPercentVersion: 'One stretch.' },
  { day: 10, activity: 'Small Boundary Practice', focusArea: 'Relationships, Lifestyle', goal: 'Set one low stakes boundary today.', whyItWorks: 'Boundaries reduce overwhelm and build agency.', tenPercentVersion: 'Silence notifications for 5 minutes.' },
  { day: 11, activity: 'Body Scan Meditation', focusArea: 'Body, Mind', goal: 'Do a 10 minute body scan, noticing sensations without fixing.', whyItWorks: 'Interoception increases emotional regulation.', tenPercentVersion: 'Scan one body part.' },
  { day: 12, activity: 'Sensory Nature Connection', focusArea: 'Nature, Body', goal: 'Spend 15 minutes outdoors focusing on one sense at a time.', whyItWorks: 'Nature reduces stress and restores attention.', tenPercentVersion: 'Step outside for 1 minute.' },
  { day: 13, activity: 'Emotional Release Movement', focusArea: 'Body, Spirit', goal: 'Move freely to music — shaking, stomping, or punching a pillow (if safe).', whyItWorks: 'Movement releases stored activation.', tenPercentVersion: '30 seconds.' },
  { day: 14, activity: 'Rest Block', focusArea: 'Lifestyle, Body', goal: 'Schedule 30–60 minutes of intentional rest.', whyItWorks: 'Rest is essential for sustainable motivation.', tenPercentVersion: '5 minutes.' },

  { day: 15, activity: 'Relationship Gratitude', focusArea: 'Relationships, Mind', goal: 'Send a message thanking someone for a specific quality they bring to your life.', whyItWorks: 'Gratitude strengthens relational bonds.', tenPercentVersion: 'One sentence.' },
  { day: 16, activity: 'Value Aligned Action', focusArea: 'Spirit, Lifestyle', goal: 'Choose one personal value and take a small action aligned with it.', whyItWorks: 'Values based action increases intrinsic motivation.', tenPercentVersion: '2 minute action.' },
  { day: 17, activity: 'Digital Detox (1 Hour)', focusArea: 'Lifestyle, Mind', goal: 'Put devices away for one hour and engage in a non digital activity.', whyItWorks: 'Reduces overstimulation and avoidance.', tenPercentVersion: '10 minutes.' },
  { day: 18, activity: 'Seeking Support Practice', focusArea: 'Relationships, Mind', goal: 'Ask a trusted person for a small, specific need.', whyItWorks: 'Asking for help builds relational safety.', tenPercentVersion: 'Ask via text.' },
  { day: 19, activity: 'Mirror Talk Affirmation', focusArea: 'Spirit, Mind', goal: 'Look in the mirror for 30 seconds and repeat an affirmation.', whyItWorks: 'Self witnessing increases self trust.', tenPercentVersion: 'Whisper the affirmation.' },
  { day: 20, activity: 'Awe Experience', focusArea: 'Spirit, Nature', goal: 'Engage with something awe evoking — sky, music, cosmos.', whyItWorks: 'Awe expands perspective and reduces self focus.', tenPercentVersion: '30 seconds.' },
  { day: 21, activity: 'Boundary Review', focusArea: 'Relationships, Mind', goal: 'Reflect on whether you respected your boundaries this week.', whyItWorks: 'Accountability strengthens self leadership.', tenPercentVersion: 'One reflection.' },

  { day: 22, activity: 'Habit Stacking', focusArea: 'Lifestyle, Mind', goal: 'Choose a micro habit and attach it to an existing routine.', whyItWorks: 'Habit stacking increases consistency.', tenPercentVersion: 'One breath after brushing teeth.' },
  { day: 23, activity: 'Nature\'s Resilience Reflection', focusArea: 'Nature, Mind', goal: 'Find an example of resilience in nature and reflect on how it mirrors your own.', whyItWorks: 'Symbolic reflection deepens meaning.', tenPercentVersion: 'One sentence.' },
  { day: 24, activity: 'Act of Kindness', focusArea: 'Relationships, Spirit', goal: 'Do a small act of kindness for someone.', whyItWorks: 'Kindness increases wellbeing and connection.', tenPercentVersion: 'Hold a door.' },
  { day: 25, activity: 'Identify an Avoidance Pattern', focusArea: 'Mind, Lifestyle', goal: 'Name one thing you\'ve been avoiding. Break it into a 5 minute step.', whyItWorks: 'Reduces avoidance and builds momentum.', tenPercentVersion: '1 minute step.' },
  { day: 26, activity: 'Future Self Visualization', focusArea: 'Mind, Spirit', goal: 'Visualize your life 6 months from now, aligned with your insights.', whyItWorks: 'Future self connection increases motivation.', tenPercentVersion: '1 minute.' },
  { day: 27, activity: 'Create an Integration Ritual', focusArea: 'Lifestyle, Spirit', goal: 'Choose a simple ritual to anchor your insights for the next 4 days.', whyItWorks: 'Ritual stabilizes identity and intention.', tenPercentVersion: 'One breath ritual.' },
  { day: 28, activity: 'Longer Nature Walk', focusArea: 'Nature, Body', goal: 'Take a 30 minute walk focusing on rhythm and ease.', whyItWorks: 'Movement + nature boosts mood and clarity.', tenPercentVersion: '5 minutes.' },
  { day: 29, activity: 'Challenge Reflection', focusArea: 'Mind, Lifestyle', goal: 'Review your Day 1 insights. What was easiest? What was most meaningful?', whyItWorks: 'Reflection consolidates change.', tenPercentVersion: 'One insight.' },
  { day: 30, activity: 'Celebrate Your Accomplishment', focusArea: 'Spirit, Relationships', goal: 'Celebrate in a way that feels restorative and meaningful.', whyItWorks: 'Celebration marks transformation and reinforces identity.', tenPercentVersion: 'One joyful moment.' },
];

const getFocusIcon = (focus: string) => {
  if (focus.includes('Mind')) return <Brain size={18} />;
  if (focus.includes('Body')) return <Heart size={18} />;
  if (focus.includes('Relationships')) return <Users size={18} />;
  if (focus.includes('Spirit')) return <Compass size={18} />;
  if (focus.includes('Nature')) return <Leaf size={18} />;
  return <Zap size={18} />;
};

const getFocusColor = (focus: string) => {
  if (focus.includes('Mind')) return 'bg-teal-50 text-teal-700 border-teal-200';
  if (focus.includes('Body')) return 'bg-blue-50 text-blue-700 border-blue-200';
  if (focus.includes('Relationships')) return 'bg-pink-50 text-pink-700 border-pink-200';
  if (focus.includes('Spirit')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (focus.includes('Nature')) return 'bg-green-50 text-green-700 border-green-200';
  if (focus.includes('Lifestyle')) return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-yellow-50 text-yellow-700 border-yellow-200';
};

export function MotivationChallenge({ onNavigate }: MotivationChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay } = useChallengeProgress('motivation', 'Motivation Challenge');


  if (showChallenge) {
    return (
      <ChallengeAccessWrapper challengeId="motivation" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-yellow-50 to-white min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <button
              onClick={() => setShowChallenge(false)}
              className="flex items-center text-yellow-700 hover:text-yellow-900 transition-colors"
            >
              <ArrowLeft size={20} className="mr-2" />
              Back to Overview
            </button>
          </div>

          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-yellow-500 to-amber-500 rounded-full mb-6">
              <Zap className="text-white" size={40} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              30-Day Motivation & Integration Challenge
            </h1>
            <div className="bg-gradient-to-r from-yellow-100 to-amber-100 rounded-lg border border-yellow-200 p-6 max-w-3xl mx-auto mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Mission</h2>
              <p className="text-gray-700 leading-relaxed">
                To help you turn insight into embodiment through gentle, evidence based practices that honor your pace, reduce avoidance, and build genuine momentum.
              </p>
            </div>
          </div>

          <div className="space-y-12">
            <div className="bg-white rounded-lg shadow-sm border border-yellow-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 1: Mind & Self-Compassion (Days 1–7)</h2>
              <p className="text-gray-600 mb-6">
                Reframing insights, building safety, and creating a compassionate foundation for change.
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(0, 7).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-yellow-300'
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
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getFocusColor(practice.focusArea)}`}>
                            {getFocusIcon(practice.focusArea)}
                            {practice.focusArea}
                          </span>
                        </div>
                        <p className="text-gray-900 font-semibold mb-2">{practice.activity}</p>
                        <p className="text-gray-700 mb-2">{practice.goal}</p>
                        <div className="mt-3 space-y-1.5">
                          <p className="text-sm text-gray-600"><span className="font-medium">Why it works:</span> {practice.whyItWorks}</p>
                          <p className="text-sm text-amber-700 bg-amber-50 px-3 py-1.5 rounded-md inline-block"><span className="font-medium">10% version:</span> {practice.tenPercentVersion}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-yellow-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 2: Body & Somatic Connection (Days 8–14)</h2>
              <p className="text-gray-600 mb-6">
                Reconnecting with your physical self, reducing avoidance, and building body trust.
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(7, 14).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-yellow-300'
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
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getFocusColor(practice.focusArea)}`}>
                            {getFocusIcon(practice.focusArea)}
                            {practice.focusArea}
                          </span>
                        </div>
                        <p className="text-gray-900 font-semibold mb-2">{practice.activity}</p>
                        <p className="text-gray-700 mb-2">{practice.goal}</p>
                        <div className="mt-3 space-y-1.5">
                          <p className="text-sm text-gray-600"><span className="font-medium">Why it works:</span> {practice.whyItWorks}</p>
                          <p className="text-sm text-amber-700 bg-amber-50 px-3 py-1.5 rounded-md inline-block"><span className="font-medium">10% version:</span> {practice.tenPercentVersion}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-yellow-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 3: Relationships & Spirit (Days 15–21)</h2>
              <p className="text-gray-600 mb-6">
                Deepening connection, aligning with values, and expanding meaning.
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(14, 21).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-yellow-300'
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
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getFocusColor(practice.focusArea)}`}>
                            {getFocusIcon(practice.focusArea)}
                            {practice.focusArea}
                          </span>
                        </div>
                        <p className="text-gray-900 font-semibold mb-2">{practice.activity}</p>
                        <p className="text-gray-700 mb-2">{practice.goal}</p>
                        <div className="mt-3 space-y-1.5">
                          <p className="text-sm text-gray-600"><span className="font-medium">Why it works:</span> {practice.whyItWorks}</p>
                          <p className="text-sm text-amber-700 bg-amber-50 px-3 py-1.5 rounded-md inline-block"><span className="font-medium">10% version:</span> {practice.tenPercentVersion}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-yellow-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 4: Lifestyle & Nature (Days 22–30)</h2>
              <p className="text-gray-600 mb-6">
                Building sustainable habits, meaningful rituals, and long term integration.
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(21, 30).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-yellow-300'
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
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getFocusColor(practice.focusArea)}`}>
                            {getFocusIcon(practice.focusArea)}
                            {practice.focusArea}
                          </span>
                        </div>
                        <p className="text-gray-900 font-semibold mb-2">{practice.activity}</p>
                        <p className="text-gray-700 mb-2">{practice.goal}</p>
                        <div className="mt-3 space-y-1.5">
                          <p className="text-sm text-gray-600"><span className="font-medium">Why it works:</span> {practice.whyItWorks}</p>
                          <p className="text-sm text-amber-700 bg-amber-50 px-3 py-1.5 rounded-md inline-block"><span className="font-medium">10% version:</span> {practice.tenPercentVersion}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-yellow-600 to-amber-600 text-white rounded-lg shadow-lg p-8 text-center">
              <h2 className="text-2xl font-bold mb-3">
                Progress: {completedDays.size} of 30 Days Complete
              </h2>
              <div className="w-full bg-yellow-400 rounded-full h-3 mb-4">
                <div
                  className="bg-white h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(completedDays.size / 30) * 100}%` }}
                ></div>
              </div>
              <p className="text-yellow-50">
                Integration is not a race. Small, consistent steps are more powerful than big leaps. Be gentle with yourself, celebrate every action, and trust the process.
              </p>
            </div>
          </div>
        </div>
      </div>
      </ChallengeAccessWrapper>
    );
  }

  return (
    <ChallengeAccessWrapper challengeId="motivation" onNavigate={onNavigate}>
    <div className="bg-gradient-to-b from-yellow-50 to-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-yellow-500 to-amber-500 rounded-full mb-6">
            <Zap className="text-white" size={40} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            30-Day Motivation & Integration Challenge
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            A trauma informed journey to transform psychedelic insights into sustainable, meaningful action
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-yellow-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              Psychedelic experiences often provide profound insights—but translating those insights into lasting change can feel overwhelming. This challenge bridges the gap between awareness and action, helping you build motivation from the inside out. Through trauma-informed, evidence-based practices, you'll move from feeling stuck to creating meaningful momentum in your life.
            </p>
            <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">What You'll Gain</h3>
            <div className="space-y-3">
              <div className="flex items-start">
                <CheckCircle2 className="text-yellow-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Daily practices to clarify and embody your core insights</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-yellow-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Tools to overcome procrastination, avoidance, and self-judgment</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-yellow-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Small, achievable actions that build genuine self-efficacy</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-yellow-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Somatic and relational practices to deepen integration</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-yellow-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">A sustainable framework for long-term growth and purpose</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-yellow-100 to-amber-100 rounded-lg border border-yellow-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-yellow-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">Course Phases</h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              This challenge is divided into four weeks, each focusing on a core area of integration. Each day includes one practice designed to help you embody your insights and build momentum.
            </p>
            <div className="bg-white rounded-lg p-6 mt-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 1: Mind & Self-Compassion (Days 1–7)</h3>
                <p className="text-gray-700 text-sm">Reframing insights, building safety, and creating a compassionate foundation for change</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 2: Body & Somatic Connection (Days 8–14)</h3>
                <p className="text-gray-700 text-sm">Reconnecting with your physical self, reducing avoidance, and building body trust</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 3: Relationships & Spirit (Days 15–21)</h3>
                <p className="text-gray-700 text-sm">Deepening connection, aligning with values, and expanding meaning</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 4: Lifestyle & Nature (Days 22–30)</h3>
                <p className="text-gray-700 text-sm">Building sustainable habits, meaningful rituals, and long term integration</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Who This Is For</h2>
            <div className="space-y-3 text-gray-700">
              <p>✓ Anyone feeling stuck between insight and action after a psychedelic experience</p>
              <p>✓ People struggling with procrastination, low motivation, or avoidance</p>
              <p>✓ Those wanting to honor their journey without pressure or perfectionism</p>
              <p>✓ Individuals seeking trauma-informed, somatic approaches to change</p>
              <p>✓ Anyone wanting to build sustainable momentum toward meaningful goals</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg border border-yellow-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">What Makes This Course Different</h2>
            <p className="text-gray-700 text-center text-lg">
              Unlike traditional motivation programs, this challenge is integration-specific, trauma-informed, and focuses on building self-trust through small, compassionate actions—not willpower or force.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-yellow-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">What's Inside: A Sneak Peek</h2>
            <p className="text-gray-700 text-center mb-8 max-w-2xl mx-auto">
              Here's a preview of the first few activities to give you a feel for the journey ahead:
            </p>
            <div className="space-y-4 max-w-3xl mx-auto">
              {dailyPractices.slice(0, 3).map((practice, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-yellow-50 to-amber-50 rounded-xl p-6 border-2 border-yellow-200 hover:border-yellow-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getFocusColor(practice.focusArea)}`}>
                      {getFocusIcon(practice.focusArea)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-yellow-700">Day {practice.day}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${getFocusColor(practice.focusArea)}`}>
                          {practice.focusArea}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{practice.activity}</h3>
                      <p className="text-gray-700 text-sm leading-relaxed">{practice.goal}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-center text-gray-700 mt-8 italic">
              ...and 27 more days of carefully designed practices to support your integration
            </p>
          </div>

          <div className="bg-gradient-to-r from-yellow-600 to-amber-600 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Get Moving Again?
            </h2>
            <p className="text-lg text-yellow-50 mb-6">
              Start building momentum toward what matters—one gentle practice at a time.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={() => setShowChallenge(true)}
                className="bg-white text-yellow-700 font-semibold px-8 py-3 rounded-lg hover:bg-yellow-50 transition-colors"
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
