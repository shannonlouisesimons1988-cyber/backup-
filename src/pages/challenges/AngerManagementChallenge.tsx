import { Flame, Calendar, CheckCircle2, ArrowLeft, Brain, Users, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';
import { BackButton } from '../../components/BackButton';
import { EmergencyHelp } from '../../components/EmergencyHelp';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';

interface AngerManagementChallengeProps {
  onNavigate?: (page: string) => void;
}

interface DailyPractice {
  day: number;
  category: 'Mind' | 'Body' | 'Community' | 'Spirit';
  title: string;
  practice: string;
  whyItWorks: string;
  tenPercentVersion: string;
}

const dailyPractices: DailyPractice[] = [
  { day: 1, category: 'Mind', title: 'Notice Without Judgment', practice: 'When anger arises, simply observe: "I notice I am feeling angry." Write down what you notice without judgment.', whyItWorks: 'Observation reduces reactivity and builds emotional literacy.', tenPercentVersion: 'Say the sentence silently once.' },
  { day: 2, category: 'Body', title: 'Where Does Anger Live in Your Body?', practice: 'Scan your body when anger appears. Name the location and describe the sensation.', whyItWorks: 'Somatic awareness helps you work with anger instead of being overwhelmed by it.', tenPercentVersion: 'Identify one sensation.' },
  { day: 3, category: 'Mind', title: 'The Anger Scale', practice: 'Rate your anger from 1–10 throughout the day. Notice what feels manageable vs. overwhelming.', whyItWorks: 'Tracking intensity builds emotional range and self-regulation.', tenPercentVersion: 'Rate once.' },
  { day: 4, category: 'Body', title: 'Grounding Through the Five Senses', practice: 'Use 5-4-3-2-1 grounding when anger rises.', whyItWorks: 'Sensory grounding interrupts escalation and brings you back to the present.', tenPercentVersion: 'Do 3-2-1.' },
  { day: 5, category: 'Mind', title: 'The Pause Practice', practice: 'Before reacting, pause for 3 deep breaths.', whyItWorks: 'The pause creates space between impulse and action.', tenPercentVersion: 'One breath.' },
  { day: 6, category: 'Mind', title: 'Anger Journaling', practice: 'Write about a recent moment of anger: what happened, what you felt, what you needed.', whyItWorks: 'Journaling externalizes emotion and reduces internal pressure.', tenPercentVersion: 'Write three sentences.' },
  { day: 7, category: 'Body', title: 'The Body Anchor', practice: 'Place one hand on your heart and one on your belly. Breathe for 1 minute.', whyItWorks: 'Self-contact signals safety and reduces sympathetic activation.', tenPercentVersion: 'One breath with hands placed.' },
  { day: 8, category: 'Mind', title: 'Naming the Emotion Beneath', practice: 'Ask: "What is underneath this anger?" Name the deeper emotion gently.', whyItWorks: 'Anger often protects more vulnerable feelings.', tenPercentVersion: 'Name one emotion.' },
  { day: 9, category: 'Spirit', title: 'Safe Space Visualization', practice: 'Visualize a place where you feel completely safe. Return to it when anger arises.', whyItWorks: 'Imagery creates internal refuge and reduces overwhelm.', tenPercentVersion: 'Visualize one detail.' },
  { day: 10, category: 'Mind', title: 'Reflection & Integration', practice: 'Reflect on the past 10 days. What have you learned about your anger?', whyItWorks: 'Integration consolidates insight and builds self-trust.', tenPercentVersion: 'Write one insight.' },

  { day: 11, category: 'Mind', title: 'The Anger Timeline', practice: 'Draw a timeline marking moments when anger appeared in your life.', whyItWorks: 'Mapping patterns reveals protective themes and origins.', tenPercentVersion: 'Note three key moments.' },
  { day: 12, category: 'Mind', title: 'Letter to Your Anger', practice: 'Write a letter thanking anger for protecting you. Ask what it needs now.', whyItWorks: 'Externalizing anger builds compassion and reduces shame.', tenPercentVersion: 'Write three lines.' },
  { day: 13, category: 'Body', title: 'Somatic Release', practice: 'Release anger through movement: shaking, dancing, punching a pillow, fast walking.', whyItWorks: 'Anger is physiological; movement completes the stress cycle.', tenPercentVersion: '30 seconds of shaking.' },
  { day: 14, category: 'Mind', title: 'The Unmet Need', practice: 'Ask: "What did I need in that moment?" Name the unmet need clearly.', whyItWorks: 'Anger often signals a need for safety, respect, or rest.', tenPercentVersion: 'Name one need.' },
  { day: 15, category: 'Spirit', title: 'Inner Child Check-In', practice: 'Imagine your younger self. Ask: "What are you angry about?" Offer comfort.', whyItWorks: 'Inner child work reveals the roots of protective anger.', tenPercentVersion: 'One sentence of comfort.' },
  { day: 16, category: 'Body', title: 'Vocalization Practice', practice: 'In a private space, vocalize your anger: growl, sigh, scream into a pillow.', whyItWorks: 'Vocal expression releases tension stored in the throat and chest.', tenPercentVersion: 'One audible exhale.' },
  { day: 17, category: 'Mind', title: 'Compassionate Reframe', practice: 'Rewrite one moment of anger with compassion. What were you protecting?', whyItWorks: 'Reframing reduces self-blame and increases understanding.', tenPercentVersion: 'One compassionate sentence.' },
  { day: 18, category: 'Community', title: 'Boundary Reflection', practice: 'Reflect on a time anger signaled a boundary violation. What boundary was crossed?', whyItWorks: 'Anger is often a boundary messenger.', tenPercentVersion: 'Name one boundary.' },
  { day: 19, category: 'Spirit', title: 'The Anger Playlist', practice: 'Create a playlist that helps you feel and release anger. Let yourself move or feel.', whyItWorks: 'Music accesses emotional layers safely.', tenPercentVersion: 'One song.' },
  { day: 20, category: 'Mind', title: 'Integration & Gratitude', practice: 'Write 3 things you\'re grateful for about this process.', whyItWorks: 'Gratitude softens shame and reinforces growth.', tenPercentVersion: 'One gratitude.' },

  { day: 21, category: 'Mind', title: 'Anger as Information', practice: 'When anger arises, treat it as data. What is it telling you?', whyItWorks: 'Anger reveals values, needs, and boundaries.', tenPercentVersion: 'Write one message.' },
  { day: 22, category: 'Community', title: 'The Boundary Script', practice: 'Write a boundary script using "I" statements. Practice saying it aloud.', whyItWorks: 'Scripts reduce freeze responses and build confidence.', tenPercentVersion: 'One sentence.' },
  { day: 23, category: 'Spirit', title: 'Values Alignment Check', practice: 'Reflect on your core values. Is anger pointing to misalignment?', whyItWorks: 'Values clarify why anger arises.', tenPercentVersion: 'Name one misalignment.' },
  { day: 24, category: 'Community', title: 'Micro-Boundary Practice', practice: 'Set one small boundary today. Notice how your body responds.', whyItWorks: 'Small boundaries build relational safety and self-trust.', tenPercentVersion: 'Say "no" once.' },
  { day: 25, category: 'Community', title: 'Assertive Communication Practice', practice: 'Choose one situation to express anger constructively using calm, clear language.', whyItWorks: 'Assertiveness channels anger into healthy action.', tenPercentVersion: 'Practice one sentence.' },
  { day: 26, category: 'Mind', title: 'Self-Advocacy Reflection', practice: 'Reflect on a time you advocated for yourself. What did it feel like?', whyItWorks: 'Remembering strength reinforces empowered identity.', tenPercentVersion: 'One memory.' },
  { day: 27, category: 'Community', title: 'Repair Practice', practice: 'If anger caused harm, practice repair. If harm was internal, offer yourself compassion.', whyItWorks: 'Repair strengthens relationships and reduces shame.', tenPercentVersion: 'One sentence of repair.' },
  { day: 28, category: 'Mind', title: 'Empowered Anger Mantra', practice: 'Create a mantra for when anger arises. Repeat it throughout the day.', whyItWorks: 'Mantras rewire automatic responses.', tenPercentVersion: 'One repetition.' },
  { day: 29, category: 'Spirit', title: 'Future Self Visualization', practice: 'Visualize your future self with a healthy relationship to anger. Embody them today.', whyItWorks: 'Future self imagery strengthens long-term change.', tenPercentVersion: 'One image.' },
  { day: 30, category: 'Mind', title: 'Completion & Commitment', practice: 'Reflect on your journey. What has changed? What will you continue? Write a letter of commitment to yourself.', whyItWorks: 'Completion rituals anchor transformation.', tenPercentVersion: 'One commitment sentence.' },
];

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Mind': return <Brain size={16} />;
    case 'Body': return <Flame size={16} />;
    case 'Community': return <Users size={16} />;
    case 'Spirit': return <Sparkles size={16} />;
    default: return null;
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Mind': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Body': return 'bg-red-100 text-red-700 border-red-200';
    case 'Community': return 'bg-green-100 text-green-700 border-green-200';
    case 'Spirit': return 'bg-amber-100 text-amber-700 border-amber-200';
    default: return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

export function AngerManagementChallenge({ onNavigate }: AngerManagementChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay, loading } = useChallengeProgress('anger-management', 'Anger Management Challenge');


  if (showChallenge) {
    return (
      <ChallengeAccessWrapper challengeId="anger-management" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-red-50 to-white min-h-screen">
        <EmergencyHelp />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <button
              onClick={() => setShowChallenge(false)}
              className="flex items-center text-red-700 hover:text-red-900 transition-colors"
            >
              <ArrowLeft size={20} className="mr-2" />
              Back to Overview
            </button>
          </div>

          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-red-500 to-orange-500 rounded-full mb-6">
              <Flame className="text-white" size={40} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              30-Day Anger Transformation Journey
            </h1>
            <div className="bg-gradient-to-r from-red-100 to-orange-100 rounded-lg border border-red-200 p-6 max-w-3xl mx-auto mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Mission</h2>
              <p className="text-gray-700 leading-relaxed">
                To transform your relationship with anger by learning to observe it safely, understand its roots, release it somatically, and channel it into empowered, values-aligned action.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-red-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Phase 1: Mindful Observation & Grounding (Days 1–10)</h2>
              <p className="text-gray-600 mb-6">Building awareness, safety, and emotional space before working with anger directly.</p>
              <div className="space-y-4">
                {dailyPractices.slice(0, 10).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-red-300'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <button
                        onClick={() => toggleDay(practice.day)}
                        disabled={loading}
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

            <div className="bg-white rounded-lg shadow-sm border border-orange-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Phase 2: Understanding & Releasing (Days 11–20)</h2>
              <p className="text-gray-600 mb-6">Exploring the roots of anger, meeting its protective role, and releasing stored activation.</p>
              <div className="space-y-4">
                {dailyPractices.slice(10, 20).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-orange-300'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <button
                        onClick={() => toggleDay(practice.day)}
                        disabled={loading}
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

            <div className="bg-white rounded-lg shadow-sm border border-amber-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Phase 3: Empowered Action (Days 21–30)</h2>
              <p className="text-gray-600 mb-6">Transforming anger into clarity, boundaries, and aligned action.</p>
              <div className="space-y-4">
                {dailyPractices.slice(20, 30).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <button
                        onClick={() => toggleDay(practice.day)}
                        disabled={loading}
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
                You have just completed a powerful 30-day journey of anger transformation. This is not about perfection—it is about presence, compassion, and the courage to meet yourself exactly as you are.
              </p>
              <p className="text-gray-700 text-center">
                Anger is not something to be feared or suppressed. It is a powerful messenger that, when honoured and understood, can guide you toward the life you truly want to live.
              </p>
            </div>
          </div>
        </div>
      </div>
      </ChallengeAccessWrapper>
    );
  }

  return (
    <ChallengeAccessWrapper challengeId="anger-management" onNavigate={onNavigate}>
    <div className="bg-gradient-to-b from-red-50 via-orange-50 to-white min-h-screen">
      <EmergencyHelp />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-red-500 to-orange-500 rounded-full mb-6 shadow-lg">
            <Flame className="text-white" size={48} />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            30-Day Trauma-Informed
            <br />
            <span className="text-red-600">Anger Transformation</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Transform your relationship with anger through gentle, trauma-informed practices that honor your nervous system and empower your boundaries.
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-gradient-to-r from-red-100 to-orange-100 rounded-lg border border-red-200 p-8">
            <div className="flex items-center mb-4">
              <Flame className="text-red-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">About This Challenge</h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              Anger is not the enemy. It is a messenger, a protector, and often a response to unmet needs or past hurts. This challenge will help you understand, befriend, and transform your relationship with anger so it becomes a tool for empowerment rather than a source of shame or overwhelm.
            </p>
            <p className="text-gray-700 leading-relaxed">
              All practices in this challenge are optional and can be adapted to suit your needs. You are in complete control of your pace, and you are encouraged to honour your body's signals throughout this journey.
            </p>
          </div>

          <div className="bg-gradient-to-r from-amber-100 to-yellow-100 rounded-lg border border-amber-200 p-8">
            <div className="flex items-center mb-4">
              <Flame className="text-amber-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">Mission</h2>
            </div>
            <p className="text-gray-700 leading-relaxed text-lg">
              To transform your relationship with anger by learning to observe it safely, understand its roots, release it somatically, and channel it into empowered, values-aligned action.
            </p>
          </div>

          <div className="bg-gradient-to-r from-red-100 to-orange-100 rounded-lg border border-red-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-red-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">Course Phases</h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              Each day includes one practice designed to help you shift how you relate to anger. These aren't time-intensive — most take just 3-5 minutes — but they're powerful when done consistently.
            </p>
            <div className="bg-white rounded-lg p-6 mt-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Phase 1: Mindful Observation & Grounding (Days 1–10)</h3>
                <p className="text-gray-700 text-sm">Building awareness, safety, and emotional space before working with anger directly.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Phase 2: Understanding & Releasing (Days 11–20)</h3>
                <p className="text-gray-700 text-sm">Exploring the roots of anger, meeting its protective role, and releasing stored activation.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Phase 3: Empowered Action (Days 21–30)</h3>
                <p className="text-gray-700 text-sm">Transforming anger into clarity, boundaries, and aligned action.</p>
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
              <p>✓ Individuals integrating psychedelic experiences who are working with anger or rage</p>
              <p>✓ Anyone who feels overwhelmed by anger or struggles to express it safely</p>
              <p>✓ People who want to understand the protective role of anger and transform it into empowerment</p>
              <p>✓ Practitioners offering trauma-informed integration support around emotional regulation</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border border-red-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">What Makes This Challenge Different</h2>
            <p className="text-gray-700 text-center text-lg">
              This challenge is trauma-informed, embodied, and integration-specific. It honors your nervous system, respects your pace, and treats anger as a valid messenger rather than something to suppress or shame.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-red-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">What's Inside: A Sneak Peek</h2>
            <p className="text-gray-700 text-center mb-8 max-w-2xl mx-auto">
              Here's a preview of the first few activities to give you a feel for the journey ahead:
            </p>
            <div className="space-y-4 max-w-3xl mx-auto">
              {dailyPractices.slice(0, 3).map((practice, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-6 border-2 border-red-200 hover:border-red-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getCategoryColor(practice.category)}`}>
                      {getCategoryIcon(practice.category)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-red-700">Day {practice.day}</span>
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

          <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Transform Your Relationship with Anger?
            </h2>
            <p className="text-lg text-red-50 mb-6">
              Begin your journey toward understanding, releasing, and empowering your anger today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={() => setShowChallenge(true)}
                className="bg-white text-red-700 font-semibold px-8 py-3 rounded-lg hover:bg-red-50 transition-colors"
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
