import { Moon, Calendar, CheckCircle2, ArrowLeft, Sun, Coffee, Heart, Users } from 'lucide-react';
import { useState } from 'react';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';
import { BackButton } from '../../components/BackButton';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';

interface SleepChallengeProps {
  onNavigate?: (page: string) => void;
}

interface DailyPractice {
  day: number;
  focusArea: 'Lifestyle' | 'Body' | 'Nature' | 'Mind/Body' | 'Mind' | 'Relationships' | 'Spirit' | 'Environment';
  activity: string;
  integrationTheme: string;
}

const dailyPractices: DailyPractice[] = [
  { day: 1, focusArea: 'Lifestyle', activity: 'Set Your Sleep Window: Choose a consistent wake-up time and calculate a bedtime that allows for 7-9 hours of sleep. Commit to this schedule, even on weekends.', integrationTheme: 'Consistency (Regulating your circadian rhythm)' },
  { day: 2, focusArea: 'Body', activity: 'Morning Sunlight Exposure: Get 10-15 minutes of natural light (without sunglasses) within an hour of waking. This powerfully signals your brain to be awake and helps set your sleep time later.', integrationTheme: 'Circadian Rhythm (Waking up well to sleep well)' },
  { day: 3, focusArea: 'Lifestyle', activity: 'Caffeine & Alcohol Audit: Identify when you typically stop consuming caffeine and alcohol. Commit to a cutoff time: no caffeine after 12 PM and no alcohol 3-4 hours before bed.', integrationTheme: 'Stimulus Control (Removing evening arousal factors)' },
  { day: 4, focusArea: 'Body', activity: 'Gentle Daytime Movement: Complete 30 minutes of non-strenuous exercise (like walking or gentle yoga) earlier in the day (at least 3 hours before bed).', integrationTheme: 'Energy Release (Discharging physical tension)' },
  { day: 5, focusArea: 'Nature', activity: 'Grounding Walk: Take a 20-minute walk outside, focusing on the sensory experience—the feel of the air, the sound of your feet, and sights of the natural world.', integrationTheme: 'Embodiment & Presence (Connecting to the present moment)' },
  { day: 6, focusArea: 'Mind/Body', activity: 'Progressive Muscle Relaxation (PMR): Use a guided PMR recording for 10 minutes before bed to systematically relax your muscles, releasing stored body tension.', integrationTheme: 'Reducing Hyperarousal (Teaching the body to feel safe and relaxed)' },
  { day: 7, focusArea: 'Lifestyle', activity: 'The Bedroom Sanctuary Checklist: Evaluate your room: Is it dark, cool (around 65°F/18°C), and quiet? Fix one item (e.g., install blackout curtains or lower the thermostat).', integrationTheme: 'Safety & Environment (Optimizing the sleep space)' },
  { day: 8, focusArea: 'Body', activity: 'The Warm Bath/Shower Protocol: Take a warm bath or shower 90 minutes before your set bedtime. The cooling down afterward triggers sleepiness.', integrationTheme: 'Thermal Regulation (A natural cue for sleep onset)' },
  { day: 9, focusArea: 'Mind', activity: 'No Clock-Watching: Turn your clock face away or cover it up. If you wake in the night, practice non-judgement and resist checking the time.', integrationTheme: 'Acceptance (Stopping the cycle of performance anxiety around sleep)' },
  { day: 10, focusArea: 'Relationships', activity: 'Share Your Schedule: Inform a trusted person (partner, friend, family) about your new sleep/wake times and ask them to help you be accountable to the schedule.', integrationTheme: 'Support System (Gently integrating change with others)' },

  { day: 11, focusArea: 'Mind', activity: 'Thought Download Before Bed: 30 minutes before bed, spend 5 minutes writing down everything on your mind—worries, tasks, ideas. Close the journal and leave it outside your bedroom.', integrationTheme: 'Cognitive Offloading (Releasing mental burden before sleep)' },
  { day: 12, focusArea: 'Body', activity: '4-7-8 Breathing: Practice this calming breath pattern in bed: inhale for 4 counts, hold for 7, exhale for 8. Repeat 4 times. This activates the parasympathetic nervous system.', integrationTheme: 'Nervous System Regulation (Signaling safety to the body)' },
  { day: 13, focusArea: 'Lifestyle', activity: 'Screen Curfew: Stop using all screens (phone, TV, computer) 1 hour before bed. Use this time for reading, stretching, or quiet reflection instead.', integrationTheme: 'Light Management (Protecting melatonin production)' },
  { day: 14, focusArea: 'Body', activity: 'Body Scan Meditation: Lie in bed and slowly scan your body from toes to head, noticing any tension and breathing into those areas. Use a guided meditation if helpful.', integrationTheme: 'Somatic Awareness (Releasing tension held in the body)' },
  { day: 15, focusArea: 'Environment', activity: 'Create a Wind-Down Ritual: Design a 30-minute pre-bed routine (e.g., tea, gentle stretching, reading, soft music). Do this same ritual every night to signal to your body that sleep is coming.', integrationTheme: 'Ritual & Routine (Creating a sleep anchor)' },
  { day: 16, focusArea: 'Mind', activity: 'Gratitude Reflection: Before bed, write down or mentally list 3 things you\'re grateful for from the day. This shifts your mind from worry to appreciation.', integrationTheme: 'Positive Focus (Calming the anxious mind)' },
  { day: 17, focusArea: 'Body', activity: 'Legs Up the Wall Pose: Spend 10 minutes with your legs elevated against a wall before bed. This restorative yoga pose calms the nervous system and promotes relaxation.', integrationTheme: 'Restorative Movement (Gentle deactivation of the stress response)' },
  { day: 18, focusArea: 'Mind/Body', activity: 'Loving-Kindness Sleep Meditation: As you lie in bed, silently repeat: "May I be peaceful. May I be safe. May I rest deeply." Let these words calm your mind and body.', integrationTheme: 'Self-Compassion (Creating inner safety for sleep)' },
  { day: 19, focusArea: 'Lifestyle', activity: 'Meal Timing Check: Avoid heavy meals within 3 hours of bedtime. If hungry at night, have a light snack with protein or healthy fat (e.g., almond butter on toast).', integrationTheme: 'Digestive Rest (Supporting the body\'s sleep process)' },
  { day: 20, focusArea: 'Relationships', activity: 'Set Boundaries Around Sleep: Communicate your sleep schedule to household members. Ask for their support in keeping the environment quiet during your wind-down time.', integrationTheme: 'Boundary Setting (Protecting your rest)' },

  { day: 21, focusArea: 'Mind', activity: 'The "Worry Time" Technique: If anxious thoughts arise at night, tell yourself: "I will think about this tomorrow during my designated worry time." Set aside 10 minutes the next day to process worries.', integrationTheme: 'Thought Containment (Postponing worry to regain control)' },
  { day: 22, focusArea: 'Body', activity: 'Humming Meditation: Lie in bed and hum softly for 5 minutes. The vibration activates the vagus nerve and promotes relaxation. Notice how your body feels afterward.', integrationTheme: 'Vagal Tone (Activating the rest-and-digest response)' },
  { day: 23, focusArea: 'Mind', activity: 'Reframe Wakefulness: If you wake during the night and can\'t fall back asleep within 20 minutes, get up and do a quiet, calming activity (reading, gentle stretching) until you feel sleepy again.', integrationTheme: 'Stimulus Control (Breaking the association of bed with frustration)' },
  { day: 24, focusArea: 'Spirit', activity: 'Visualization Practice: Imagine a place where you feel completely safe and peaceful. Engage all your senses—what do you see, hear, smell, feel? Return to this place in your mind as you drift to sleep.', integrationTheme: 'Inner Refuge (Creating a mental sanctuary)' },
  { day: 25, focusArea: 'Body', activity: 'Self-Massage for Sleep: Gently massage your feet, hands, or temples with slow, rhythmic strokes before bed. This soothes the nervous system and signals relaxation.', integrationTheme: 'Touch & Comfort (Nurturing the body into rest)' },
  { day: 26, focusArea: 'Lifestyle', activity: 'Technology Boundaries: Keep your phone out of the bedroom or put it on airplane mode. Use an analog alarm clock instead of your phone to wake up.', integrationTheme: 'Digital Detox (Reducing mental stimulation)' },
  { day: 27, focusArea: 'Mind', activity: 'Affirmation Practice: Before bed, repeat a calming affirmation: "I am safe. My body knows how to rest. Sleep will come when it\'s ready." Let go of pressure to perform sleep.', integrationTheme: 'Self-Trust (Releasing control and trusting the body)' },
  { day: 28, focusArea: 'Body', activity: 'Gentle Yin Yoga Sequence: Spend 15 minutes doing slow, restorative stretches that open the hips and release tension in the lower back. Focus on deep, slow breaths.', integrationTheme: 'Somatic Release (Unwinding physical holding patterns)' },
  { day: 29, focusArea: 'Spirit', activity: 'Reflect on Your Sleep Journey: Journal about what has changed over the past month. What practices helped most? What do you want to continue? Celebrate your progress.', integrationTheme: 'Integration (Acknowledging growth and commitment)' },
  { day: 30, focusArea: 'Lifestyle', activity: 'Create Your Sustainable Sleep Plan: Choose 3-5 practices from this challenge that resonated most and commit to continuing them. Write them down and place them somewhere visible.', integrationTheme: 'Long-Term Change (Building a sustainable sleep foundation)' },
];

const getFocusIcon = (focus: string) => {
  switch (focus) {
    case 'Mind': return <CheckCircle2 size={18} />;
    case 'Body': return <Heart size={18} />;
    case 'Lifestyle': return <Coffee size={18} />;
    case 'Nature': return <Sun size={18} />;
    case 'Relationships': return <Users size={18} />;
    case 'Environment': return <Moon size={18} />;
    default: return <CheckCircle2 size={18} />;
  }
};

const getFocusColor = (focus: string) => {
  switch (focus) {
    case 'Mind': return 'bg-teal-50 text-teal-700 border-teal-200';
    case 'Body': return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Lifestyle': return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Nature': return 'bg-green-50 text-green-700 border-green-200';
    case 'Relationships': return 'bg-pink-50 text-pink-700 border-pink-200';
    case 'Environment': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Mind/Body': return 'bg-cyan-50 text-cyan-700 border-cyan-200';
    case 'Spirit': return 'bg-teal-50 text-teal-700 border-teal-200';
    default: return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};

export function SleepChallenge({ onNavigate }: SleepChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay } = useChallengeProgress('sleep', 'Sleep Challenge');


  if (showChallenge) {
    return (
      <ChallengeAccessWrapper challengeId="sleep" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-teal-50 to-white min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <button
            onClick={() => setShowChallenge(false)}
            className="flex items-center text-teal-700 hover:text-teal-900 mb-8 transition-colors"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Overview
          </button>

          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-teal-500 to-blue-500 rounded-full mb-6">
              <Moon className="text-white" size={40} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              30-Day Sleep Challenge
            </h1>
            <div className="bg-gradient-to-r from-teal-100 to-blue-100 rounded-lg border border-teal-200 p-6 max-w-3xl mx-auto mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Mission</h2>
              <p className="text-gray-700 leading-relaxed">
                To build consistent, gentle sleep habits that calm your nervous system, regulate your circadian rhythm, and help you rest more deeply—without pressure or perfectionism.
              </p>
            </div>
          </div>

          <div className="space-y-12">
            <div className="bg-white rounded-lg shadow-sm border border-teal-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Weeks 1 & 2: Building the Foundation (Days 1–10)</h2>
              <p className="text-gray-600 mb-6">
                The first phase focuses on establishing consistent physical and environmental structures to support your natural sleep-wake cycle and reduce physical hyperarousal—a common challenge in trauma recovery.
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(0, 10).map((practice) => (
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
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getFocusColor(practice.focusArea)}`}>
                            {getFocusIcon(practice.focusArea)}
                            {practice.focusArea}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-2">{practice.activity}</p>
                        <p className="text-sm text-gray-600 italic">
                          Integration Theme: {practice.integrationTheme}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-teal-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 3: Mind & Body Regulation (Days 11–20)</h2>
              <p className="text-gray-600 mb-6">
                The second phase introduces practices to calm racing thoughts, manage anxiety, and create powerful wind-down rituals that signal to your body it's time to rest.
              </p>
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
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getFocusColor(practice.focusArea)}`}>
                            {getFocusIcon(practice.focusArea)}
                            {practice.focusArea}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-2">{practice.activity}</p>
                        <p className="text-sm text-gray-600 italic">
                          Integration Theme: {practice.integrationTheme}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-teal-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 4: Sustaining & Integrating (Days 21–30)</h2>
              <p className="text-gray-600 mb-6">
                The final phase focuses on long-term strategies, deeper practices, and creating a sustainable sleep plan you can maintain beyond this challenge.
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(20, 30).map((practice) => (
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
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getFocusColor(practice.focusArea)}`}>
                            {getFocusIcon(practice.focusArea)}
                            {practice.focusArea}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-2">{practice.activity}</p>
                        <p className="text-sm text-gray-600 italic">
                          Integration Theme: {practice.integrationTheme}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-teal-600 to-blue-600 text-white rounded-lg shadow-lg p-8 text-center">
              <h2 className="text-2xl font-bold mb-3">
                Progress: {completedDays.size} of 30 Days Complete
              </h2>
              <div className="w-full bg-teal-400 rounded-full h-3 mb-4">
                <div
                  className="bg-white h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(completedDays.size / 30) * 100}%` }}
                ></div>
              </div>
              <p className="text-teal-50">
                Remember: Sleep is not a performance. These practices are invitations, not obligations. Some nights will be harder than others, and that's okay.
              </p>
            </div>
          </div>
        </div>
      </div>
      </ChallengeAccessWrapper>
    );
  }

  return (
    <ChallengeAccessWrapper challengeId="sleep" onNavigate={onNavigate}>
    <div className="bg-gradient-to-b from-teal-50 to-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-teal-500 to-blue-500 rounded-full mb-6">
            <Moon className="text-white" size={40} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Psychedelic Integration: Restful Sleep
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            30 Days to Better Sleep, Rest, and Recovery
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-teal-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              Sleep struggles often stem from a dysregulated nervous system—hypervigilance, racing thoughts, or simply not knowing how to signal to your body that it's safe to rest. Psychedelic experiences can heighten sensitivity and bring unprocessed material to the surface, sometimes disrupting sleep patterns. This challenge offers practical, trauma-informed tools to calm your nervous system, regulate your circadian rhythm, and build sustainable sleep habits—without pressure or perfectionism.
            </p>
            <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">What You'll Gain</h3>
            <div className="space-y-3">
              <div className="flex items-start">
                <CheckCircle2 className="text-teal-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Evidence-based practices to regulate your circadian rhythm and nervous system</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-teal-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Tools to quiet racing thoughts and calm nighttime anxiety</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-teal-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Gentle wind-down rituals that signal safety to your body</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-teal-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Strategies to work with insomnia without frustration or self-judgment</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-teal-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">A sustainable sleep plan you can maintain long-term</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-teal-100 to-blue-100 rounded-lg border border-teal-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-teal-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">Course Phases</h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              Each day includes one practice designed to support better sleep. Most take just 5-15 minutes, but their cumulative effect is powerful when done consistently. These aren't obligations—they're invitations to rest more deeply.
            </p>
            <div className="bg-white rounded-lg p-6 mt-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Weeks 1 & 2: Building the Foundation (Days 1–10)</h3>
                <p className="text-gray-700 text-sm">Establishing consistent physical and environmental structures to support your circadian rhythm and reduce hyperarousal</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 3: Mind & Body Regulation (Days 11–20)</h3>
                <p className="text-gray-700 text-sm">Introducing practices to calm racing thoughts, manage anxiety, and create powerful wind-down rituals</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 4: Sustaining & Integrating (Days 21–30)</h3>
                <p className="text-gray-700 text-sm">Long-term strategies, deeper practices, and creating a sustainable sleep plan beyond this challenge</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Who This Is For</h2>
            <div className="space-y-3 text-gray-700">
              <p>✓ Anyone struggling with insomnia, restlessness, or poor sleep quality</p>
              <p>✓ People with racing thoughts or anxiety at bedtime</p>
              <p>✓ Those experiencing trauma-related sleep disruptions or hypervigilance</p>
              <p>✓ Individuals integrating psychedelic experiences that have affected sleep patterns</p>
              <p>✓ Anyone wanting to build sustainable, gentle sleep habits</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg border border-teal-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">What Makes This Course Different</h2>
            <p className="text-gray-700 text-center text-lg">
              Unlike generic sleep programs, this course is trauma-informed, evidence-based, and integration-specific. It works WITH your nervous system, not against it.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-teal-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">What's Inside: A Sneak Peek</h2>
            <p className="text-gray-700 text-center mb-8 max-w-2xl mx-auto">
              Here's a preview of the first few activities to give you a feel for the journey ahead:
            </p>
            <div className="space-y-4 max-w-3xl mx-auto">
              {dailyPractices.slice(0, 3).map((practice, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-teal-50 to-blue-50 rounded-xl p-6 border-2 border-teal-200 hover:border-teal-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getFocusColor(practice.focusArea)}`}>
                      {getFocusIcon(practice.focusArea)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-teal-700">Day {practice.day}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${getFocusColor(practice.focusArea)}`}>
                          {practice.focusArea}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{practice.activity}</h3>
                      <p className="text-gray-700 text-sm leading-relaxed">{practice.integrationTheme}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-center text-gray-700 mt-8 italic">
              ...and 27 more days of carefully designed practices to support your integration
            </p>
          </div>

          <div className="bg-gradient-to-r from-teal-600 to-blue-600 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Sleep Better?
            </h2>
            <p className="text-lg text-teal-50 mb-6">
              Start building habits that support restful, restorative sleep—one gentle practice at a time.
            </p>
            <div className="flex justify-center">
              <button
                onClick={() => setShowChallenge(true)}
                className="bg-white text-teal-700 font-semibold px-8 py-3 rounded-lg hover:bg-teal-50 transition-colors"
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
