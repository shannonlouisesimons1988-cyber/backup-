import { Wind, Calendar, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';
import { BackButton } from '../../components/BackButton';
import { EmergencyHelp } from '../../components/EmergencyHelp';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';

interface SomaticResetChallengeProps {
  onNavigate?: (page: string) => void;
}

interface DailyPractice {
  day: number;
  title: string;
  practice: string;
  category: string;
  whyItWorks: string;
  tenPercentVersion: string;
}

const dailyPractices: DailyPractice[] = [
  { day: 1, title: 'Active Orienting (Basic Practice)', practice: 'Look slowly around the room. Notice 3 things that feel safe, neutral, or pleasing. Scan the boundaries: walls, floor, ceiling.', category: 'Orienting', whyItWorks: 'Orienting interrupts threat scanning and anchors you in the present.', tenPercentVersion: 'Notice one safe object.' },
  { day: 2, title: 'Color & Texture Hunt', practice: 'Find 3 calming colors and notice textures around you (soft, smooth, rough).', category: 'Orienting', whyItWorks: 'Sensory detail shifts the nervous system out of hypervigilance.', tenPercentVersion: 'Notice one color.' },
  { day: 3, title: '360 Degree Scan', practice: 'Slowly turn your head in a full circle. Name 5 safe objects around you.', category: 'Orienting', whyItWorks: 'Seeing behind you reduces unconscious threat anticipation.', tenPercentVersion: 'Turn halfway.' },
  { day: 4, title: 'Distance & Perspective', practice: 'Look at something close, mid-distance, and far away. Notice how your body responds.', category: 'Orienting', whyItWorks: 'Distance orientation widens your perceptual field and reduces tunnel vision.', tenPercentVersion: 'Notice two distances.' },
  { day: 5, title: 'Sound Orienting', practice: 'Close your eyes briefly. Identify 3 neutral or pleasant sounds.', category: 'Orienting', whyItWorks: 'Auditory orientation signals safety to the nervous system.', tenPercentVersion: 'Notice one sound.' },
  { day: 6, title: 'Touch & Temperature', practice: 'Touch 3 surfaces with different temperatures or textures. Notice which feels most calming.', category: 'Orienting', whyItWorks: 'Tactile input grounds the body and reduces dissociation.', tenPercentVersion: 'Touch one surface.' },
  { day: 7, title: 'Full Orienting Integration', practice: 'Combine senses: name 3 things you see, 2 you hear, 1 you feel that signal safety.', category: 'Orienting', whyItWorks: 'Multi-sensory orientation deepens regulation.', tenPercentVersion: 'Do 1-1-1.' },
  { day: 8, title: 'Foot to Earth Weight Shifting', practice: 'Rock your weight from one foot to the other 10 times.', category: 'Grounding', whyItWorks: 'Weight shifting increases proprioception and stability.', tenPercentVersion: 'Rock twice.' },
  { day: 9, title: 'Root Down', practice: 'Stand barefoot if possible. Press all four corners of each foot into the ground. Imagine roots growing downward.', category: 'Grounding', whyItWorks: 'Imagery + pressure signals grounded safety.', tenPercentVersion: 'Press feet once.' },
  { day: 10, title: 'Seated Grounding', practice: 'Sit with feet flat. Press feet down and notice your sit bones supported by the chair.', category: 'Grounding', whyItWorks: 'Support awareness reduces sympathetic activation.', tenPercentVersion: 'Notice sit bones only.' },
  { day: 11, title: 'Walking Meditation', practice: 'Walk slowly for 5 minutes, noticing each step.', category: 'Pacing', whyItWorks: 'Slow pacing interrupts urgency and hyperarousal.', tenPercentVersion: '30 seconds.' },
  { day: 12, title: 'Leg & Hip Awareness', practice: 'Bend and straighten your knees 5 times. Notice sensations in legs and hips.', category: 'Grounding', whyItWorks: 'Lower body awareness increases embodied presence.', tenPercentVersion: 'One bend.' },
  { day: 13, title: 'Stomp & Ground', practice: 'Stomp gently 10 times. Say internally: "I am here. I am grounded."', category: 'Grounding', whyItWorks: 'Stomping discharges activation and reinforces presence.', tenPercentVersion: 'One stomp.' },
  { day: 14, title: 'Grounding Review', practice: 'Repeat your favorite grounding practice for 5 minutes. Journal what you notice.', category: 'Integration', whyItWorks: 'Reflection consolidates somatic learning.', tenPercentVersion: '1 minute.' },
  { day: 15, title: 'Deep Humming', practice: 'Hum a deep tone for 1 minute. Feel the vibration.', category: 'Vagal Toning', whyItWorks: 'Vibration stimulates vagal pathways.', tenPercentVersion: 'One hum.' },
  { day: 16, title: 'Singing in the Shower', practice: 'Sing loudly in a private space.', category: 'Vagal Toning', whyItWorks: 'Vocalization activates the social engagement system.', tenPercentVersion: 'Hum one line.' },
  { day: 17, title: 'Gargling Practice', practice: 'Gargle vigorously for 30–60 seconds.', category: 'Vagal Toning', whyItWorks: 'Throat activation stimulates vagal branches.', tenPercentVersion: '10 seconds.' },
  { day: 18, title: 'Om Chanting', practice: 'Chant "Om" slowly 10 times.', category: 'Vagal Toning', whyItWorks: 'Long exhalations + vibration = deep regulation.', tenPercentVersion: 'One chant.' },
  { day: 19, title: 'Sighing Practice', practice: 'Take a deep breath and sigh audibly 10 times.', category: 'Vagal Toning', whyItWorks: 'Sighing resets respiratory patterns.', tenPercentVersion: 'One sigh.' },
  { day: 20, title: 'Laughter Yoga', practice: 'Laugh out loud for 1 minute (fake is fine).', category: 'Vagal Toning', whyItWorks: 'Laughter releases tension and stimulates vagal tone.', tenPercentVersion: '10 seconds.' },
  { day: 21, title: 'Cold Water Splash', practice: 'Splash cold water on your face for 30 seconds.', category: 'Vagal Toning', whyItWorks: 'Cold exposure activates the dive reflex and calms the system.', tenPercentVersion: 'One splash.' },
  { day: 22, title: 'Gentle Shake (Hands & Arms)', practice: 'Shake hands and arms for 60 seconds.', category: 'Release', whyItWorks: 'Shaking discharges sympathetic energy.', tenPercentVersion: '10 seconds.' },
  { day: 23, title: 'Leg Shake & Release', practice: 'Shake each leg for 30 seconds.', category: 'Release', whyItWorks: 'Leg shaking releases lower body tension.', tenPercentVersion: 'Shake one leg.' },
  { day: 24, title: 'Full Body Shake', practice: 'Shake your whole body for 90 seconds.', category: 'Release', whyItWorks: 'Full body shaking completes the stress cycle.', tenPercentVersion: '20 seconds.' },
  { day: 25, title: 'Tremor Practice (TRE Inspired)', practice: 'Lie on your back, knees bent, feet together. Allow natural tremors for 5 minutes.', category: 'Release', whyItWorks: 'Tremoring releases deep muscular holding patterns.', tenPercentVersion: '1 minute.' },
  { day: 26, title: 'Pushing Practice', practice: 'Push firmly against a wall for 30 seconds.', category: 'Release', whyItWorks: 'Pushing activates strength and releases stored fight energy.', tenPercentVersion: '5 seconds.' },
  { day: 27, title: 'Dance Discharge', practice: 'Dance freely for 5 minutes.', category: 'Release', whyItWorks: 'Free movement supports emotional and somatic release.', tenPercentVersion: '30 seconds.' },
  { day: 28, title: 'Yawning & Stretching', practice: 'Intentionally yawn 5 times and stretch fully after each.', category: 'Release', whyItWorks: 'Yawning resets the nervous system; stretching releases tension.', tenPercentVersion: 'One yawn.' },
  { day: 29, title: 'Gentle Rocking', practice: 'Rock forward/back or side/side for 3 minutes.', category: 'Release', whyItWorks: 'Rhythmic rocking soothes the nervous system.', tenPercentVersion: '20 seconds.' },
  { day: 30, title: 'Integration & Celebration', practice: 'Create a 10 minute Somatic Reset Routine combining orienting, grounding, vagal toning, and release. Celebrate your completion.', category: 'Integration', whyItWorks: 'Integration turns practices into embodied habits.', tenPercentVersion: 'Choose one practice to continue.' },
];

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Orienting': return 'bg-cyan-100 text-cyan-700 border-cyan-200';
    case 'Grounding': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Pacing': return 'bg-sky-100 text-sky-700 border-sky-200';
    case 'Vagal Toning': return 'bg-teal-100 text-teal-700 border-teal-200';
    case 'Release': return 'bg-rose-100 text-rose-700 border-rose-200';
    case 'Integration': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    default: return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

export function SomaticResetChallenge({ onNavigate }: SomaticResetChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay } = useChallengeProgress('somatic-reset', 'Somatic Reset Challenge');


  if (showChallenge) {
    return (
      <ChallengeAccessWrapper challengeId="somatic-reset" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-cyan-50 to-white min-h-screen">
        <EmergencyHelp />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <button
            onClick={() => setShowChallenge(false)}
            className="flex items-center text-cyan-700 hover:text-cyan-900 mb-8 transition-colors"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Overview
          </button>

          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full mb-6">
              <Wind className="text-white" size={40} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              30-Day Somatic Reset Journey
            </h1>
            <div className="bg-gradient-to-r from-cyan-100 to-blue-100 rounded-lg border border-cyan-200 p-6 max-w-3xl mx-auto mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Mission</h2>
              <p className="text-gray-700 leading-relaxed">
                To gently retrain your nervous system through orienting, grounding, vagal toning, and somatic release — helping you shift from hypervigilance into embodied safety.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-cyan-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Week 1: Orienting & Safety (Days 1-7)</h2>
              <p className="text-gray-600 mb-6">
                Shifting attention outward to confirm present moment safety (Somatic Experiencing).
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(0, 7).map((practice) => (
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
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <span className="font-bold text-gray-900">Day {practice.day}</span>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(practice.category)}`}>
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
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Week 2: Grounding & Pacing (Days 8-14)</h2>
              <p className="text-gray-600 mb-6">
                Using the lower body to anchor the system and reduce the "floating" or scattered feeling.
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(7, 14).map((practice) => (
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
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <span className="font-bold text-gray-900">Day {practice.day}</span>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(practice.category)}`}>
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
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Week 3: Vagal Toning Movements (Days 15-21)</h2>
              <p className="text-gray-600 mb-6">
                Toning the vagus nerve to regulate heart rate, breath, and emotional state (Polyvagal Theory).
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(14, 21).map((practice) => (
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
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <span className="font-bold text-gray-900">Day {practice.day}</span>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(practice.category)}`}>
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
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Week 4: Gentle Release (Days 22-30)</h2>
              <p className="text-gray-600 mb-6">
                Supporting the completion of the stress cycle and releasing stored activation.
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(21, 30).map((practice) => (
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
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <span className="font-bold text-gray-900">Day {practice.day}</span>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(practice.category)}`}>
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

            <div className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg shadow-lg p-8 text-center">
              <h2 className="text-2xl font-bold mb-3">
                Progress: {completedDays.size} of 30 Days Complete
              </h2>
              <div className="w-full bg-cyan-400 rounded-full h-3 mb-4">
                <div
                  className="bg-white h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(completedDays.size / 30) * 100}%` }}
                ></div>
              </div>
              <p className="text-cyan-50">
                Keep going! Each day of somatic practice helps you release stored tension and reconnect with safety.
              </p>
            </div>
          </div>
        </div>
      </div>
      </ChallengeAccessWrapper>
    );
  }

  return (
    <ChallengeAccessWrapper challengeId="somatic-reset" onNavigate={onNavigate}>
    <div className="bg-gradient-to-b from-cyan-50 to-white min-h-screen">
      <EmergencyHelp />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full mb-6">
            <Wind className="text-white" size={40} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Somatic Reset Challenge
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            30 days of body-based practices to release tension and reconnect with your body's wisdom
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-cyan-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              A trauma-informed program to release stored tension, regulate your nervous system, and reconnect with the safety and wisdom of your body. Through evidence-based techniques from Somatic Experiencing, Polyvagal Theory, and Trauma Release Exercises, you'll gently retrain your nervous system through orienting, grounding, vagal toning, and somatic release — helping you shift from hypervigilance into embodied safety.
            </p>
            <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">What You'll Gain</h3>
            <div className="space-y-3">
              <div className="flex items-start">
                <CheckCircle2 className="text-cyan-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Daily somatic exercises to release stored tension</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-cyan-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Practices to build body awareness and interoception</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-cyan-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Tools to work with stored trauma and activation</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-cyan-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Nervous system regulation through embodied practices</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-cyan-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">A deeper sense of safety and presence in your body</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-cyan-100 to-blue-100 rounded-lg border border-cyan-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-cyan-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">Course Structure</h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              Each day includes one somatic practice designed to help you release tension and reconnect with your body. These practices are gentle, trauma-informed, and based on evidence-based approaches to nervous system regulation.
            </p>
            <div className="bg-white rounded-lg p-6 mt-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 1: Orienting & Safety (Days 1-7)</h3>
                <p className="text-gray-700 text-sm">Shifting attention outward to confirm present moment safety (Somatic Experiencing).</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 2: Grounding & Pacing (Days 8-14)</h3>
                <p className="text-gray-700 text-sm">Using the lower body to anchor the system and reduce the "floating" or scattered feeling.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 3: Vagal Toning Movements (Days 15-21)</h3>
                <p className="text-gray-700 text-sm">Toning the vagus nerve to regulate heart rate, breath, and emotional state (Polyvagal Theory).</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 4: Gentle Release (Days 22-30)</h3>
                <p className="text-gray-700 text-sm">Supporting the completion of the stress cycle and releasing stored activation.</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Who This Is For</h2>
            <div className="space-y-3 text-gray-700">
              <p>✓ Anyone holding chronic tension or pain</p>
              <p>✓ People working through trauma stored in the body</p>
              <p>✓ Those feeling disconnected from their bodies</p>
              <p>✓ Anyone wanting to feel more embodied and present</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg border border-cyan-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">What Makes This Challenge Different</h2>
            <p className="text-gray-700 text-center text-lg">
              This challenge combines evidence-based somatic practices from Somatic Experiencing, Polyvagal Theory, and Trauma Release Exercises into one comprehensive program.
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
                  className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl p-6 border-2 border-cyan-200 hover:border-cyan-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-cyan-100 flex items-center justify-center">
                      <Wind className="text-cyan-700" size={20} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-cyan-700">Day {practice.day}</span>
                        <span className="text-xs px-2 py-1 rounded-full bg-cyan-100 text-cyan-700">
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

          <div className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Come Home to Your Body?
            </h2>
            <p className="text-lg text-cyan-50 mb-6">
              Start releasing tension and reconnecting with your body's wisdom today.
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
