import { Eye, Calendar, CheckCircle2, ArrowLeft, Brain, Heart, Users, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';
import { BackButton } from '../../components/BackButton';
import { EmergencyHelp } from '../../components/EmergencyHelp';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';

interface HypervigilanceChallengeProps {
  onNavigate?: (page: string) => void;
}

interface DailyPractice {
  day: number;
  title: string;
  category: 'Mind' | 'Body' | 'Mind/Body' | 'Mind/Spirit' | 'Relationships/Mind' | 'Nature/Mind' | 'Relationships' | 'Mind/Lifestyle' | 'Lifestyle/Body' | 'Body/Mind' | 'Relationships/Spirit' | 'Nature/Lifestyle' | 'Body/Relationships' | 'Nature/Spirit' | 'Lifestyle';
  practice: string;
  whyItWorks: string;
  tenPercentVersion: string;
}

const dailyPractices: DailyPractice[] = [
  { day: 1, title: 'Clarify Your Insight & Action', category: 'Mind', practice: 'Review your core psychedelic insight. Write one specific, measurable action you want to take this month.', whyItWorks: 'Clarity reduces overwhelm and anchors motivation.', tenPercentVersion: 'Write one sentence.' },
  { day: 2, title: 'Body Scan & Resourcing Spot', category: 'Body', practice: 'Do a 5 minute body scan. Identify one neutral or pleasant area ("Resourcing Spot"). Return to it 3 times today.', whyItWorks: 'Resourcing builds internal safety and reduces hyperarousal.', tenPercentVersion: 'Notice one safe spot.' },
  { day: 3, title: '4-7-8 or Diaphragmatic Breathing', category: 'Body', practice: 'Practice 4-7-8 breathing for 5 minutes. Repeat when vigilance rises.', whyItWorks: 'Slow exhalation activates parasympathetic regulation.', tenPercentVersion: 'One slow exhale.' },
  { day: 4, title: '5-4-3-2-1 Grounding', category: 'Mind/Body', practice: 'Use the sensory grounding technique to settle into the present moment.', whyItWorks: 'Sensory orientation interrupts threat loops.', tenPercentVersion: 'Do 3-2-1 instead.' },
  { day: 5, title: 'Jaw Release Practice', category: 'Body', practice: 'Massage your jaw hinges in circles. Slowly open/close your mouth 5–10 times. Yawn if possible.', whyItWorks: 'Jaw tension is linked to sympathetic activation.', tenPercentVersion: 'One gentle yawn.' },
  { day: 6, title: 'Expressive Processing', category: 'Mind/Spirit', practice: 'Spend 15 minutes journaling, drawing, or moving to express emotions or sensations from the week.', whyItWorks: 'Expression releases stored activation safely.', tenPercentVersion: '2 minutes.' },
  { day: 7, title: 'Swaying & Weekly Check-In', category: 'Body', practice: 'Do 10 minutes of gentle swaying or stretching. Log the grounding technique that worked best this week.', whyItWorks: 'Rhythmic movement soothes the nervous system.', tenPercentVersion: '1 minute.' },

  { day: 8, title: 'Boundary Script', category: 'Relationships/Mind', practice: 'Identify one weak boundary. Write a script for maintaining it this week.', whyItWorks: 'Scripts reduce freeze/fawn responses.', tenPercentVersion: 'One sentence.' },
  { day: 9, title: 'Heart-Belly Hold', category: 'Body', practice: 'Place one hand on your heart, one on your abdomen. Apply gentle pressure and breathe for 3 minutes.', whyItWorks: 'Self contact increases vagal tone and safety.', tenPercentVersion: '30 seconds.' },
  { day: 10, title: 'Inner Sanctuary Visualization', category: 'Mind/Spirit', practice: 'Spend 10 minutes visualizing a place where you feel completely safe.', whyItWorks: 'Imagery creates internal refuge during activation.', tenPercentVersion: 'Visualize one detail.' },
  { day: 11, title: 'Tense & Release (Hands & Feet)', category: 'Body', practice: 'Tense hands/feet for 5 seconds, release for 10. Repeat 3 times.', whyItWorks: 'Small muscle release reduces global tension.', tenPercentVersion: 'One cycle.' },
  { day: 12, title: 'Nature Micro-Observation', category: 'Nature/Mind', practice: 'Observe a natural object for 10 minutes. Notice 3 new details.', whyItWorks: 'Nature attention reduces hypervigilance.', tenPercentVersion: 'Notice one detail.' },
  { day: 13, title: 'Active Listening Presence', category: 'Relationships', practice: 'Spend 15 minutes with someone, fully present and undistracted.', whyItWorks: 'Safe connection regulates the nervous system.', tenPercentVersion: '3 minutes.' },
  { day: 14, title: 'Insight & Body Response Check-In', category: 'Mind/Body', practice: 'Re-read your Day 1 insight. Journal how your body responds now — resistance or ease.', whyItWorks: 'Tracking shifts builds self-trust.', tenPercentVersion: 'One sentence.' },

  { day: 15, title: 'Rhythmic Movement', category: 'Body', practice: 'Do 15 minutes of rhythmic movement (rocking, dancing, bilateral tapping).', whyItWorks: 'Rhythm stabilizes the nervous system.', tenPercentVersion: '1 minute.' },
  { day: 16, title: 'Cold Water or Gargling', category: 'Body', practice: 'Splash cold water on your face for 30 seconds or gargle loudly for 1 minute.', whyItWorks: 'Vagal stimulation reduces hyperarousal.', tenPercentVersion: '5 seconds.' },
  { day: 17, title: 'Habit-Anchored Breathing', category: 'Mind/Lifestyle', practice: 'Choose a daily habit and anchor 4-7-8 breathing to it for the rest of the month.', whyItWorks: 'Habit stacking increases consistency.', tenPercentVersion: 'One breath.' },
  { day: 18, title: 'Mindful Eating (5 Senses)', category: 'Lifestyle/Body', practice: 'Eat one piece of fruit or sip a drink mindfully using all senses.', whyItWorks: 'Sensory grounding interrupts vigilance.', tenPercentVersion: 'One mindful bite.' },
  { day: 19, title: 'Body Map of Tension & Calm', category: 'Body/Mind', practice: 'Draw a simple body outline. Mark where tension lives and where calm exists.', whyItWorks: 'Mapping increases somatic awareness.', tenPercentVersion: 'Mark two spots.' },
  { day: 20, title: 'Accountability Check-In', category: 'Relationships/Spirit', practice: 'Share one small win with a supportive friend or group.', whyItWorks: 'Co-regulation strengthens progress.', tenPercentVersion: 'Send a short message.' },
  { day: 21, title: 'Screen Break & Nature Listening', category: 'Nature/Lifestyle', practice: 'Take a 1 hour screen break. Spend 15 minutes listening to natural sounds.', whyItWorks: 'Reduces overstimulation and restores calm.', tenPercentVersion: '5 minutes.' },

  { day: 22, title: 'Values Reflection', category: 'Mind/Spirit', practice: 'Reflect on your psychedelic insight. Identify 3 core values it points to.', whyItWorks: 'Values guide long-term regulation.', tenPercentVersion: 'One value.' },
  { day: 23, title: 'Practicing "No" with Safety', category: 'Body/Relationships', practice: 'Say "No" to an imaginary request. Notice posture, breath, and voice.', whyItWorks: 'Practicing boundaries reduces fawn responses.', tenPercentVersion: 'Whisper "No."' },
  { day: 24, title: 'Melt into the Floor', category: 'Body', practice: 'Lie down and imagine melting or sinking into the surface beneath you.', whyItWorks: 'Imagery + gravity reduces muscular guarding.', tenPercentVersion: '1 minute.' },
  { day: 25, title: 'Awe in Nature', category: 'Nature/Spirit', practice: 'Observe something vast for 10 minutes — sky, tree, water.', whyItWorks: 'Awe expands perspective and softens vigilance.', tenPercentVersion: '30 seconds.' },
  { day: 26, title: 'Letter to Future Self', category: 'Mind/Spirit', practice: 'Write a letter to your future self about your insights and somatic tools.', whyItWorks: 'Future self connection increases follow-through.', tenPercentVersion: 'Three sentences.' },
  { day: 27, title: 'Conscious Discharge', category: 'Body', practice: 'Shake, stomp, or run in place for 5 minutes.', whyItWorks: 'Discharge releases stored sympathetic energy.', tenPercentVersion: '30 seconds.' },
  { day: 28, title: 'Micro Action Commitment', category: 'Mind/Lifestyle', practice: 'Review your Day 1 action. Choose one new micro action for the next two weeks.', whyItWorks: 'Small steps build sustainable change.', tenPercentVersion: 'One micro step.' },
  { day: 29, title: 'Grounding Repetition Day', category: 'Body', practice: 'Use a grounding technique (Self-Hold, 5-4-3-2-1, or Breathing) 5 times today.', whyItWorks: 'Repetition rewires safety pathways.', tenPercentVersion: 'Use once.' },
  { day: 30, title: 'Regulation Go-To List', category: 'Mind/Lifestyle', practice: 'Identify the 3 techniques (somatic, relational, lifestyle) that helped most. Create your "Regulation Go-To List."', whyItWorks: 'A personalized toolkit supports long-term resilience.', tenPercentVersion: 'List one technique.' },
];

const getCategoryIcon = (category: string) => {
  if (category.includes('Mind')) return <Brain size={18} />;
  if (category.includes('Body')) return <Heart size={18} />;
  if (category.includes('Relationships')) return <Users size={18} />;
  if (category.includes('Spirit')) return <Sparkles size={18} />;
  return <CheckCircle2 size={18} />;
};

const getCategoryColor = (category: string) => {
  if (category.includes('Mind') && category.includes('Body')) return 'bg-amber-100 text-amber-700 border-amber-200';
  if (category.includes('Mind') && category.includes('Spirit')) return 'bg-purple-100 text-purple-700 border-purple-200';
  if (category.includes('Body') && category.includes('Relationships')) return 'bg-blue-100 text-blue-700 border-blue-200';
  if (category.includes('Mind') && category.includes('Lifestyle')) return 'bg-orange-100 text-orange-700 border-orange-200';
  if (category.includes('Lifestyle') && category.includes('Body')) return 'bg-orange-100 text-orange-700 border-orange-200';
  if (category.includes('Relationships') && category.includes('Mind')) return 'bg-blue-100 text-blue-700 border-blue-200';
  if (category.includes('Relationships') && category.includes('Spirit')) return 'bg-purple-100 text-purple-700 border-purple-200';
  if (category.includes('Nature') && category.includes('Mind')) return 'bg-green-100 text-green-700 border-green-200';
  if (category.includes('Nature') && category.includes('Lifestyle')) return 'bg-green-100 text-green-700 border-green-200';
  if (category.includes('Nature') && category.includes('Spirit')) return 'bg-green-100 text-green-700 border-green-200';
  if (category.includes('Mind')) return 'bg-emerald-100 text-emerald-700 border-emerald-200';
  if (category.includes('Body')) return 'bg-teal-100 text-teal-700 border-teal-200';
  if (category.includes('Relationships')) return 'bg-blue-100 text-blue-700 border-blue-200';
  return 'bg-gray-100 text-gray-700 border-gray-200';
};

export function HypervigilanceChallenge({ onNavigate }: HypervigilanceChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay } = useChallengeProgress('hypervigilance', 'Hypervigilance Challenge');


  if (showChallenge) {
    return (
      <ChallengeAccessWrapper challengeId="hypervigilance" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-emerald-50 to-white min-h-screen">
        <EmergencyHelp />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <button
              onClick={() => setShowChallenge(false)}
              className="flex items-center text-emerald-700 hover:text-emerald-900 transition-colors"
            >
              <ArrowLeft size={20} className="mr-2" />
              Back to Overview
            </button>
          </div>

          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full mb-6">
              <Eye className="text-white" size={40} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              30 Day Hypervigilance Journey
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              A trauma-informed program to gently retrain your nervous system
            </p>
            <div className="bg-gradient-to-r from-emerald-100 to-teal-100 rounded-lg border border-emerald-200 p-6 max-w-3xl mx-auto mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Mission</h2>
              <p className="text-gray-700 leading-relaxed">
                To help your nervous system relax when safety is present through gentle somatic practices, grounding techniques, and values-aligned action.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-emerald-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 1: Mind-Body Connection & Grounding (Days 1–7)</h2>
              <p className="text-gray-600 mb-6">Establishing a baseline of safety through core somatic and grounding practices.</p>
              <div className="space-y-4">
                {dailyPractices.slice(0, 7).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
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
                        <h3 className="font-semibold text-gray-900 mb-2">{practice.title}</h3>
                        <p className="text-gray-700 leading-relaxed mb-3">{practice.practice}</p>
                        <div className="bg-white bg-opacity-60 rounded p-3 mb-2">
                          <p className="text-sm text-gray-600"><span className="font-medium">Why it works:</span> {practice.whyItWorks}</p>
                        </div>
                        <div className="bg-blue-50 rounded p-3">
                          <p className="text-sm text-blue-900"><span className="font-medium">10% version:</span> {practice.tenPercentVersion}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-emerald-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 2: Boundaries, Relationships & Resourcing (Days 8–14)</h2>
              <p className="text-gray-600 mb-6">Expanding safety into relational and internal boundaries.</p>
              <div className="space-y-4">
                {dailyPractices.slice(7, 14).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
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
                        <h3 className="font-semibold text-gray-900 mb-2">{practice.title}</h3>
                        <p className="text-gray-700 leading-relaxed mb-3">{practice.practice}</p>
                        <div className="bg-white bg-opacity-60 rounded p-3 mb-2">
                          <p className="text-sm text-gray-600"><span className="font-medium">Why it works:</span> {practice.whyItWorks}</p>
                        </div>
                        <div className="bg-blue-50 rounded p-3">
                          <p className="text-sm text-blue-900"><span className="font-medium">10% version:</span> {practice.tenPercentVersion}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-emerald-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 3: Lifestyle & Embodiment (Days 15–21)</h2>
              <p className="text-gray-600 mb-6">Using movement and routine to reinforce safety and self-trust.</p>
              <div className="space-y-4">
                {dailyPractices.slice(14, 21).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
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
                        <h3 className="font-semibold text-gray-900 mb-2">{practice.title}</h3>
                        <p className="text-gray-700 leading-relaxed mb-3">{practice.practice}</p>
                        <div className="bg-white bg-opacity-60 rounded p-3 mb-2">
                          <p className="text-sm text-gray-600"><span className="font-medium">Why it works:</span> {practice.whyItWorks}</p>
                        </div>
                        <div className="bg-blue-50 rounded p-3">
                          <p className="text-sm text-blue-900"><span className="font-medium">10% version:</span> {practice.tenPercentVersion}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-emerald-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 4: Integration & Future Vision (Days 22–30)</h2>
              <p className="text-gray-600 mb-6">Solidifying gains and planning for long-term nervous system regulation.</p>
              <div className="space-y-4">
                {dailyPractices.slice(21, 30).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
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
                        <h3 className="font-semibold text-gray-900 mb-2">{practice.title}</h3>
                        <p className="text-gray-700 leading-relaxed mb-3">{practice.practice}</p>
                        <div className="bg-white bg-opacity-60 rounded p-3 mb-2">
                          <p className="text-sm text-gray-600"><span className="font-medium">Why it works:</span> {practice.whyItWorks}</p>
                        </div>
                        <div className="bg-blue-50 rounded p-3">
                          <p className="text-sm text-blue-900"><span className="font-medium">10% version:</span> {practice.tenPercentVersion}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg shadow-lg p-8 text-center">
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
                Keep going! Each day brings you closer to a calmer, more regulated nervous system.
              </p>
            </div>
          </div>
        </div>
      </div>
      </ChallengeAccessWrapper>
    );
  }

  return (
    <ChallengeAccessWrapper challengeId="hypervigilance" onNavigate={onNavigate}>
    <div className="bg-gradient-to-b from-emerald-50 to-white min-h-screen">
      <EmergencyHelp />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full mb-6">
            <Eye className="text-white" size={40} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            30 Day Hypervigilance Journey
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            A trauma-informed program to gently retrain your nervous system
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-emerald-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              Hypervigilance is exhausting. Your nervous system is constantly on high alert, scanning for danger, even when you're safe. This challenge helps you gently retrain your system to relax and trust safety when it's present.
            </p>
            <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">What You'll Gain</h3>
            <div className="space-y-3">
              <div className="flex items-start">
                <CheckCircle2 className="text-emerald-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Somatic practices to downregulate your nervous system</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-emerald-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Tools to recognise and shift out of hypervigilant states</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-emerald-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Grounding techniques for feeling safer in your body</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-emerald-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Practices to rebuild a sense of internal safety</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-emerald-100 to-teal-100 rounded-lg border border-emerald-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-emerald-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">Course Structure</h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              Each day includes one small practice designed to help you feel safer in your body and more regulated in your nervous system.
            </p>
            <div className="bg-white rounded-lg p-6 mt-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 1: Mind-Body Connection & Grounding (Days 1–7)</h3>
                <p className="text-gray-700 text-sm">Establishing a baseline of safety through core somatic and grounding practices.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 2: Boundaries, Relationships & Resourcing (Days 8–14)</h3>
                <p className="text-gray-700 text-sm">Expanding safety into relational and internal boundaries.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 3: Lifestyle & Embodiment (Days 15–21)</h3>
                <p className="text-gray-700 text-sm">Using movement and routine to reinforce safety and self-trust.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 4: Integration & Future Vision (Days 22–30)</h3>
                <p className="text-gray-700 text-sm">Solidifying gains and planning for long-term nervous system regulation.</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Who This Is For</h2>
            <div className="space-y-3 text-gray-700">
              <p>✓ Anyone with trauma or PTSD</p>
              <p>✓ People who feel constantly on edge or alert</p>
              <p>✓ Those who struggle to relax or feel safe</p>
              <p>✓ Anyone exhausted from hypervigilance</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg border border-emerald-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">What Makes This Challenge Different</h2>
            <p className="text-gray-700 text-center text-lg">
              Unlike generic stress management programs, this challenge is trauma-informed, somatically-focused, and specifically designed for hypervigilance.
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
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{practice.title}</h3>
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

          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Feel Safer?
            </h2>
            <p className="text-lg text-emerald-50 mb-6">
              Start retraining your nervous system to relax and rest.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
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
