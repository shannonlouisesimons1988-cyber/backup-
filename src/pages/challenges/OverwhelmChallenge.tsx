import { Cloud, Calendar, CheckCircle2, ArrowLeft, Brain, Users, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';
import { BackButton } from '../../components/BackButton';
import { EmergencyHelp } from '../../components/EmergencyHelp';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';

interface OverwhelmChallengeProps {
  onNavigate?: (page: string) => void;
}

interface DailyPractice {
  day: number;
  title: string;
  category: 'Mind' | 'Body' | 'Community' | 'Spirit';
  practice: string;
  whyItWorks: string;
  tenPercentVersion: string;
}

const dailyPractices: DailyPractice[] = [
  { day: 1, title: 'Ground Through Your Feet', category: 'Body', practice: 'Stand barefoot (or imagine it). Press gently into the ground and feel the support beneath you.', whyItWorks: 'Grounding increases proprioception and signals safety.', tenPercentVersion: 'Press feet into the floor once.' },
  { day: 2, title: 'Name What Is True Right Now', category: 'Mind', practice: 'When overwhelm appears, name 3 true things: "I am breathing. I am safe. This will pass."', whyItWorks: 'Present moment orientation interrupts catastrophic thinking.', tenPercentVersion: 'Name one truth.' },
  { day: 3, title: 'The 4-7-8 Breath', category: 'Body', practice: 'Inhale 4, hold 7, exhale 8 — repeat 3 times.', whyItWorks: 'Slow exhalation activates the parasympathetic system.', tenPercentVersion: 'One slow exhale.' },
  { day: 4, title: 'List What You Can Control Today', category: 'Mind', practice: 'Write down 3 small things you can control right now.', whyItWorks: 'Overwhelm shrinks when you focus on manageable steps.', tenPercentVersion: 'Write one item.' },
  { day: 5, title: 'Ask for One Thing', category: 'Community', practice: 'Reach out to someone and ask for one small thing — a check-in, a listening ear, a tiny task.', whyItWorks: 'Co-regulation reduces overwhelm and isolation.', tenPercentVersion: 'Send a single message.' },
  { day: 6, title: 'Permission to Rest', category: 'Spirit', practice: 'Set a 10 minute timer and rest without guilt.', whyItWorks: 'Rest restores capacity and reduces nervous system load.', tenPercentVersion: '1 minute of stillness.' },
  { day: 7, title: 'Progressive Muscle Relaxation', category: 'Body', practice: 'Tense and release each muscle group slowly.', whyItWorks: 'Tension release reduces sympathetic activation.', tenPercentVersion: 'Relax shoulders only.' },
  { day: 8, title: 'The "Not Today" List', category: 'Mind', practice: 'Write down everything you will not do today.', whyItWorks: 'Reduces pressure and creates psychological space.', tenPercentVersion: 'One "not today."' },
  { day: 9, title: 'Notice One Moment of Beauty', category: 'Spirit', practice: 'Pause to take in one moment of beauty — a sound, a color, a movement.', whyItWorks: 'Beauty interrupts overwhelm and restores presence.', tenPercentVersion: 'Notice one detail.' },
  { day: 10, title: 'Reflect on Safety', category: 'Mind', practice: 'Reflect on what helped you feel safer this week.', whyItWorks: 'Integration strengthens nervous system trust.', tenPercentVersion: 'One insight.' },

  { day: 11, title: 'Set One Boundary Today', category: 'Mind', practice: 'Choose one boundary that creates space — say no, limit screens, ask for time alone.', whyItWorks: 'Boundaries reduce overwhelm and protect capacity.', tenPercentVersion: 'One micro boundary.' },
  { day: 12, title: 'No Stimulation Window', category: 'Body', practice: 'Give yourself 30 minutes with no screens, noise, or input.', whyItWorks: 'Sensory rest resets the nervous system.', tenPercentVersion: '5 minutes.' },
  { day: 13, title: 'Write a Permission Slip', category: 'Spirit', practice: 'Write yourself a permission slip for what you need: rest, slowness, space, not knowing.', whyItWorks: 'Permission reduces internal pressure and shame.', tenPercentVersion: 'One sentence.' },
  { day: 14, title: 'Identify Your "Enough" Point', category: 'Mind', practice: 'Notice when you\'ve had enough stimulation. Stop before overwhelm hits.', whyItWorks: 'Early detection prevents shutdown.', tenPercentVersion: 'Notice one cue.' },
  { day: 15, title: 'Delegate or Release One Thing', category: 'Community', practice: 'Choose one task to delegate or let go entirely.', whyItWorks: 'Reduces load and reinforces self-worth.', tenPercentVersion: 'Release one micro task.' },
  { day: 16, title: 'Somatic Shaking', category: 'Body', practice: 'Shake your body gently for 2 minutes.', whyItWorks: 'Shaking discharges stored stress (mammalian stress cycle).', tenPercentVersion: '20 seconds.' },
  { day: 17, title: 'Visualize Your Safe Space', category: 'Spirit', practice: 'Spend 5 minutes imagining a place of deep calm and spaciousness.', whyItWorks: 'Imagery creates internal refuge.', tenPercentVersion: 'One sensory detail.' },
  { day: 18, title: 'Name What You Are NOT Responsible For', category: 'Mind', practice: 'Write down 3 things you are not responsible for.', whyItWorks: 'Overwhelm often comes from over-responsibility.', tenPercentVersion: 'One item.' },
  { day: 19, title: 'Hand on Heart Practice', category: 'Body', practice: 'Place your hand on your heart and breathe slowly. Say: "I am doing my best."', whyItWorks: 'Self-soothing increases vagal tone.', tenPercentVersion: 'One breath.' },
  { day: 20, title: 'Integration Check-In', category: 'Mind', practice: 'Reflect on the space you created. What feels different now?', whyItWorks: 'Reflection consolidates change.', tenPercentVersion: 'One sentence.' },

  { day: 21, title: 'Morning Intention for Calm', category: 'Spirit', practice: 'Set one intention: "Today, I choose calm. I honor my pace."', whyItWorks: 'Intention shapes nervous system tone for the day.', tenPercentVersion: 'Whisper the intention once.' },
  { day: 22, title: 'Create a Calming Ritual', category: 'Body', practice: 'Design a 5 minute ritual (tea, stretching, breathwork, music).', whyItWorks: 'Ritual creates predictability and safety.', tenPercentVersion: '1 minute ritual.' },
  { day: 23, title: 'Notice Early Warning Signs', category: 'Mind', practice: 'Identify early signs of overwhelm — tight chest, irritability, racing thoughts.', whyItWorks: 'Early awareness prevents escalation.', tenPercentVersion: 'Name one sign.' },
  { day: 24, title: 'Share Your Needs Clearly', category: 'Community', practice: 'Practice saying: "I need [space/quiet/support/time]."', whyItWorks: 'Clear communication reduces relational stress.', tenPercentVersion: 'Say it once aloud.' },
  { day: 25, title: 'The Orienting Practice', category: 'Body', practice: 'Look around the room slowly. Notice shapes, colors, textures.', whyItWorks: 'Orienting signals safety to the nervous system.', tenPercentVersion: 'Notice one object.' },
  { day: 26, title: 'Build Your Calm Toolkit', category: 'Mind', practice: 'Write down 5 practices that help you feel calm. Keep it visible.', whyItWorks: 'Tools reduce panic when overwhelm rises.', tenPercentVersion: 'Write one tool.' },
  { day: 27, title: 'Gratitude for Your Nervous System', category: 'Spirit', practice: 'Thank your nervous system for trying to protect you.', whyItWorks: 'Compassion reduces shame and softens reactivity.', tenPercentVersion: 'One sentence of gratitude.' },
  { day: 28, title: 'Plan for Future Overwhelm', category: 'Mind', practice: 'Write a plan for what you\'ll do next time overwhelm arises.', whyItWorks: 'Preparedness reduces fear and helplessness.', tenPercentVersion: 'One step.' },
  { day: 29, title: 'Future Self Visualization', category: 'Spirit', practice: 'Imagine your future self who moves with calm and ease. Embody them today.', whyItWorks: 'Future self imagery strengthens long-term change.', tenPercentVersion: 'One image.' },
  { day: 30, title: 'Completion Reflection', category: 'Mind', practice: 'Reflect on the entire journey. What shifted? What will you keep? Write a letter of celebration and commitment.', whyItWorks: 'Completion rituals anchor transformation.', tenPercentVersion: 'One commitment sentence.' },
];

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Mind': return <Brain size={16} />;
    case 'Body': return <Cloud size={16} />;
    case 'Community': return <Users size={16} />;
    case 'Spirit': return <Sparkles size={16} />;
    default: return null;
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Mind': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Body': return 'bg-teal-100 text-teal-700 border-teal-200';
    case 'Community': return 'bg-green-100 text-green-700 border-green-200';
    case 'Spirit': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    default: return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

export function OverwhelmChallenge({ onNavigate }: OverwhelmChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay } = useChallengeProgress('managing-overwhelm', 'Managing Overwhelm Challenge');

  if (showChallenge) {
    return (
      <ChallengeAccessWrapper challengeId="overwhelm" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-cyan-50 to-white min-h-screen">
        <EmergencyHelp />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <button
              onClick={() => setShowChallenge(false)}
              className="flex items-center text-cyan-700 hover:text-cyan-900 transition-colors"
            >
              <ArrowLeft size={20} className="mr-2" />
              Back to Overview
            </button>
          </div>

          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full mb-6">
              <Cloud className="text-white" size={40} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
              30-Day Overwhelm Recovery Journey
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Nervous System Safety, Spaciousness, and Calm
            </p>
            <div className="bg-gradient-to-r from-cyan-100 to-teal-100 rounded-lg border border-cyan-200 p-6 max-w-3xl mx-auto">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Mission</h2>
              <p className="text-gray-700 leading-relaxed">
                To help you create nervous system safety, spaciousness, and calm as you integrate psychedelic experiences. Each day offers one simple, achievable step — so you can move forward without pressure, shame, or overwhelm.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-cyan-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Phase 1: Re-Establishing Safety (Days 1–10)</h2>
              <p className="text-gray-600 mb-6">Reconnecting with the body, the present moment, and the truth that you are safe right now.</p>
              <div className="space-y-4">
                {dailyPractices.slice(0, 10).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-cyan-300'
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

            <div className="bg-white rounded-lg shadow-sm border border-teal-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Phase 2: Creating Space (Days 11–20)</h2>
              <p className="text-gray-600 mb-6">Reducing input, protecting energy, and expanding internal spaciousness.</p>
              <div className="space-y-4">
                {dailyPractices.slice(10, 20).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-teal-300'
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

            <div className="bg-white rounded-lg shadow-sm border border-cyan-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Phase 3: Sustaining Calm (Days 21–30)</h2>
              <p className="text-gray-600 mb-6">Building long-term habits that support calm, clarity, and nervous system resilience.</p>
              <div className="space-y-4">
                {dailyPractices.slice(20, 30).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-cyan-300'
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

            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">Closing Message</h2>
              <p className="text-gray-700 text-center mb-4">
                You have completed 30 days of nervous system care. This journey is not about perfection — it's about showing up for yourself with compassion, consistency, and gentleness.
              </p>
              <p className="text-gray-700 text-center">
                You are building the foundation for a calmer, more grounded life. Keep going, one breath at a time.
              </p>
            </div>
          </div>
        </div>
      </div>
      </ChallengeAccessWrapper>
    );
  }

  return (
    <ChallengeAccessWrapper challengeId="overwhelm" onNavigate={onNavigate}>
    <div className="bg-gradient-to-b from-cyan-50 via-teal-50 to-white min-h-screen">
      <EmergencyHelp />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full mb-6 shadow-lg">
            <Cloud className="text-white" size={48} />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
            Psychedelic Integration:
            <br />
            <span className="text-cyan-600">Overcoming Overwhelm</span>
          </h1>
          <p className="text-2xl text-gray-600 max-w-3xl mx-auto">
            30 Days to Nervous System Safety, Spaciousness, and Calm
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-gradient-to-r from-cyan-100 to-teal-100 rounded-lg border border-cyan-200 p-8">
            <div className="flex items-center mb-4">
              <Cloud className="text-cyan-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">Overview</h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              Psychedelic experiences can be profound, but the days and weeks afterward often feel overwhelming. This course is designed to help you create safety, spaciousness, and stability as you integrate your journey.
            </p>
            <p className="text-gray-700 leading-relaxed">
              Through 30 days of gentle, trauma-informed practices, you'll learn how to regulate your nervous system, honor your limits, and build a calmer, more grounded relationship with yourself. Each day offers one simple, achievable step—so you can move forward without pressure, shame, or overwhelm.
            </p>
          </div>

          <div className="bg-gradient-to-r from-teal-100 to-cyan-100 rounded-lg border border-teal-200 p-8">
            <div className="flex items-center mb-4">
              <Sparkles className="text-teal-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">What You'll Gain</h2>
            </div>
            <div className="space-y-3 text-gray-700">
              <p>✓ Tools to regulate your nervous system after psychedelic sessions</p>
              <p>✓ A step-by-step plan to reduce overwhelm and create space</p>
              <p>✓ Practices for grounding, self-compassion, and emotional regulation</p>
              <p>✓ Strategies to sustain calm and prevent future overwhelm</p>
              <p>✓ A sense of agency and safety during difficult integration periods</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-cyan-100 to-teal-100 rounded-lg border border-cyan-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-cyan-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">Course Phases</h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              Each day includes one practice designed to help you regulate your nervous system and create calm. These are simple, achievable steps that take just 3-5 minutes but create lasting change when practiced consistently.
            </p>
            <div className="bg-white rounded-lg p-6 mt-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Phase 1: Re-Establishing Safety (Days 1–10)</h3>
                <p className="text-gray-700 text-sm">Reconnecting with the body, the present moment, and the truth that you are safe right now.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Phase 2: Creating Space (Days 11–20)</h3>
                <p className="text-gray-700 text-sm">Reducing input, protecting energy, and expanding internal spaciousness.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Phase 3: Sustaining Calm (Days 21–30)</h3>
                <p className="text-gray-700 text-sm">Building long-term habits that support calm, clarity, and nervous system resilience.</p>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Safety Notes</h2>
            <ul className="space-y-3">
              <li className="flex items-start">
                <span className="text-amber-700 font-bold mr-3 text-xl">•</span>
                <p className="text-gray-700 leading-relaxed">
                  <strong>Pause anytime:</strong> If a practice feels too intense or triggering, you have full permission to pause, skip, or modify it. Your safety always comes first.
                </p>
              </li>
              <li className="flex items-start">
                <span className="text-amber-700 font-bold mr-3 text-xl">•</span>
                <p className="text-gray-700 leading-relaxed">
                  <strong>Adapt practices as needed:</strong> Every nervous system is different. Feel free to adjust the practices to match your capacity on any given day.
                </p>
              </li>
              <li className="flex items-start">
                <span className="text-amber-700 font-bold mr-3 text-xl">•</span>
                <p className="text-gray-700 leading-relaxed">
                  <strong>Choose what feels supportive:</strong> Not every practice will resonate with you, and that is okay. Pick the ones that feel right for where you are today.
                </p>
              </li>
              <li className="flex items-start">
                <span className="text-amber-700 font-bold mr-3 text-xl">•</span>
                <p className="text-gray-700 leading-relaxed">
                  <strong>You are in control of the pace:</strong> This is your journey. Move as slowly or as quickly as feels safe and supportive for you.
                </p>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Who This Is For</h2>
            <div className="space-y-3 text-gray-700">
              <p>✓ Individuals integrating psychedelic experiences who feel overwhelmed</p>
              <p>✓ Clients navigating difficult or challenging journeys</p>
              <p>✓ Anyone seeking trauma-informed, gentle support for nervous system regulation</p>
              <p>✓ People who want structure without pressure</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-cyan-50 to-teal-50 rounded-lg border border-cyan-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">What Makes This Course Different</h2>
            <p className="text-gray-700 text-center text-lg">
              Unlike generic wellness programs, this course is trauma-informed, evidence-based, person-centred, and integration-specific. It meets you where you are and honors your unique nervous system needs.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-cyan-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">What's Inside: A Sneak Peek</h2>
            <p className="text-gray-700 text-center mb-8 max-w-2xl mx-auto">
              Here's a preview of the first few activities to give you a feel for the journey ahead:
            </p>
            <div className="space-y-4 max-w-3xl mx-auto">
              {dailyPractices.slice(0, 3).map((practice, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-cyan-50 to-teal-50 rounded-xl p-6 border-2 border-cyan-200 hover:border-cyan-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getCategoryColor(practice.category)}`}>
                      {getCategoryIcon(practice.category)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-cyan-700">Day {practice.day}</span>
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

          <div className="bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Move from Overwhelm to Calm?
            </h2>
            <p className="text-lg text-cyan-50 mb-6">
              Begin your journey toward nervous system safety, spaciousness, and lasting calm today.
            </p>
            <div className="flex justify-center">
              <button
                onClick={() => setShowChallenge(true)}
                className="bg-white text-cyan-700 font-semibold px-8 py-3 rounded-lg hover:bg-cyan-50 transition-colors"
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
