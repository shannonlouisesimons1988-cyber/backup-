import { Heart, Calendar, CheckCircle2, ArrowLeft, Brain, Users, Sparkles, Leaf, Home } from 'lucide-react';
import { useState } from 'react';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';

interface SelfCompassionChallengeProps {
  onNavigate?: (page: string) => void;
}

interface DailyPractice {
  day: number;
  category: 'Body' | 'Mind' | 'Spirit' | 'Community' | 'Nature' | 'Lifestyle';
  activity: string;
  practice: string;
  notes: string;
}

const dailyPractices: DailyPractice[] = [
  // Phase 1: Physiological Safety & Softening (Days 1-10)
  {
    day: 1,
    category: 'Body',
    activity: 'Somatic Hand to Heart',
    practice: 'Place a hand on your chest. Feel the warmth. Silently say: "I am here for you."',
    notes: 'Parasympathetic activation through touch. 10% version: One breath with your hand on your chest.'
  },
  {
    day: 2,
    category: 'Mind',
    activity: 'Naming the Protector',
    practice: 'Shift from "I am a failure" → "A part of me feels like a failure."',
    notes: 'IFS defusion reduces identification with the critic. 10% version: Change one word.'
  },
  {
    day: 3,
    category: 'Spirit',
    activity: 'The Imperfection Audit',
    practice: 'Leave one thing imperfect today. Sit with the discomfort.',
    notes: 'Exposure to imperfection builds distress tolerance. 10% version: Notice one imperfect thing without fixing it.'
  },
  {
    day: 4,
    category: 'Body',
    activity: 'Weighted Comfort',
    practice: 'Use a weighted blanket or heavy coat for 10 minutes.',
    notes: 'Deep pressure stimulation signals safety. 10% version: Place one heavy pillow on your lap.'
  },
  {
    day: 5,
    category: 'Community',
    activity: 'Common Humanity',
    practice: 'Write three struggles all humans share.',
    notes: 'Reduces shame through shared experience. 10% version: Write one.'
  },
  {
    day: 6,
    category: 'Mind',
    activity: 'The Why of the Critic',
    practice: 'Ask your critic: "What are you trying to protect me from?"',
    notes: 'Protectors soften when understood. 10% version: Ask silently.'
  },
  {
    day: 7,
    category: 'Nature',
    activity: 'Natural Resilience',
    practice: 'Find something imperfect in nature. Notice its beauty.',
    notes: 'Externalizing resilience reduces self blame. 10% version: Look out a window and notice one natural detail.'
  },
  {
    day: 8,
    category: 'Body',
    activity: 'Vagus Nerve Reset',
    practice: 'Massage behind your ears. Exhale longer than you inhale.',
    notes: 'Polyvagal regulation. 10% version: One long exhale.'
  },
  {
    day: 9,
    category: 'Spirit',
    activity: 'The Good Enough Mantra',
    practice: 'After tasks, say: "That was good enough for today."',
    notes: 'Rewrites perfectionistic standards. 10% version: Whisper "enough."'
  },
  {
    day: 10,
    category: 'Mind',
    activity: 'Peak Love Recall',
    practice: 'Recall a moment of pure love from your journey.',
    notes: 'Reinforces emotional memory and integration. 10% version: Recall one image or sensation.'
  },

  // Phase 2: Narrative Re-Parenting & Flexibility (Days 11-20)
  {
    day: 11,
    category: 'Mind',
    activity: 'The Friend Filter',
    practice: 'Ask: "Would I say this to a child?"',
    notes: 'Perspective taking softens harsh self talk. 10% version: Ask once today.'
  },
  {
    day: 12,
    category: 'Body',
    activity: 'Yin Movement',
    practice: 'Slow stretching for 10 minutes.',
    notes: 'Builds interoceptive awareness and self trust. 10% version: One gentle stretch.'
  },
  {
    day: 13,
    category: 'Spirit',
    activity: 'Letter from Self',
    practice: 'Write a letter to your inner child from your Wise Self.',
    notes: 'IFS re parenting creates secure attachment. 10% version: Write one sentence.'
  },
  {
    day: 14,
    category: 'Community',
    activity: 'The Small No',
    practice: 'Say "no" to one minor request.',
    notes: 'Boundary setting strengthens self advocacy. 10% version: Say "not now."'
  },
  {
    day: 15,
    category: 'Mind',
    activity: 'Sitting with vulnerable inner parts (from IFS)',
    practice: 'Sit with a part that feels unlovable.',
    notes: 'Non judgmental presence begins unburdening. 10% version: Sit for 30 seconds.'
  },
  {
    day: 16,
    category: 'Body',
    activity: 'Mindful Nourishment',
    practice: 'Eat one snack slowly and intentionally.',
    notes: 'Reframes nourishment as care. 10% version: One mindful bite.'
  },
  {
    day: 17,
    category: 'Spirit',
    activity: 'Forgiveness Visualization',
    practice: 'Visualize hugging your younger self.',
    notes: 'Reduces shame and self blame. 10% version: Picture one moment.'
  },
  {
    day: 18,
    category: 'Lifestyle',
    activity: 'Digital Sanctuary',
    practice: 'Mute or unfollow one comparison trigger.',
    notes: 'Environmental shaping reduces self judgment. 10% version: Mute one notification.'
  },
  {
    day: 19,
    category: 'Body',
    activity: 'Earthing',
    practice: 'Walk barefoot or hold a natural object.',
    notes: 'Grounding reduces dissociation. 10% version: Touch one natural texture.'
  },
  {
    day: 20,
    category: 'Mind',
    activity: 'The Suffering Re Frame',
    practice: 'Say: "This is a moment of suffering. May I be kind to myself."',
    notes: 'Neff\'s self compassion break. 10% version: Whisper "kindness."'
  },

  // Phase 3: Embodied Self Leadership (Days 21-30)
  {
    day: 21,
    category: 'Mind',
    activity: 'Values Over Perfection',
    practice: 'Choose one value and act from it.',
    notes: 'ACT values work builds identity. 10% version: Think about the value.'
  },
  {
    day: 22,
    category: 'Body',
    activity: 'Power Softening',
    practice: 'Alternate between power pose and child\'s pose.',
    notes: 'Integrates strength and vulnerability. 10% version: One posture shift.'
  },
  {
    day: 23,
    category: 'Community',
    activity: 'Vulnerability Sharing',
    practice: 'Tell a safe person you\'re working on self kindness.',
    notes: 'Reduces shame through connection. 10% version: Send a text.'
  },
  {
    day: 24,
    category: 'Spirit',
    activity: 'Awe Hunting',
    practice: 'Spend 10 minutes looking for awe.',
    notes: 'Awe reduces self focus and softens ego. 10% version: Notice one awe moment.'
  },
  {
    day: 25,
    category: 'Mind',
    activity: 'Quiet Wins List',
    practice: 'List 3 quiet wins.',
    notes: 'Counters negative filtering. 10% version: List one.'
  },
  {
    day: 26,
    category: 'Body',
    activity: 'Heart Lung Bridge',
    practice: 'Chest opening posture for 5 minutes.',
    notes: 'Releases emotional armoring. 10% version: 30 seconds.'
  },
  {
    day: 27,
    category: 'Community',
    activity: 'Invisible String Altruism',
    practice: 'Do one anonymous act of kindness.',
    notes: 'Builds intrinsic worth. 10% version: One tiny act.'
  },
  {
    day: 28,
    category: 'Spirit',
    activity: 'Secure Base Anchor',
    practice: 'Hold a small object and anchor self worth into it.',
    notes: 'Transitional objects support regulation. 10% version: Hold it for 10 seconds.'
  },
  {
    day: 29,
    category: 'Mind',
    activity: 'Grief & Gratitude Letter',
    practice: 'Thank your Inner Critic and assert leadership.',
    notes: 'IFS parts negotiation. 10% version: Write one line.'
  },
  {
    day: 30,
    category: 'Body',
    activity: 'Cellular Celebration Walk',
    practice: 'Walk with the mantra: "I am… enough."',
    notes: 'Embodied affirmation consolidates change. 10% version: 10 steps.'
  },
];

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Mind': return <Brain size={18} />;
    case 'Body': return <Heart size={18} />;
    case 'Spirit': return <Sparkles size={18} />;
    case 'Community': return <Users size={18} />;
    case 'Nature': return <Leaf size={18} />;
    case 'Lifestyle': return <Home size={18} />;
    default: return <Heart size={18} />;
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Mind': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Body': return 'bg-rose-100 text-rose-700 border-rose-200';
    case 'Spirit': return 'bg-teal-100 text-teal-700 border-teal-200';
    case 'Community': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'Nature': return 'bg-green-100 text-green-700 border-green-200';
    case 'Lifestyle': return 'bg-amber-100 text-amber-700 border-amber-200';
    default: return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

export function SelfCompassionChallenge({ onNavigate }: SelfCompassionChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay } = useChallengeProgress('self-compassion', 'Self-Compassion Challenge');


  if (showChallenge) {
    const progress = (completedDays.size / 30) * 100;

    return (
      <ChallengeAccessWrapper challengeId="self-compassion" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-rose-50 to-white min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <button
            onClick={() => setShowChallenge(false)}
            className="flex items-center text-rose-700 hover:text-rose-900 mb-8 transition-colors"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Overview
          </button>

          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              The Self-Compassion Integration Lab
            </h1>
            <p className="text-xl text-gray-700 italic">
              A 30 day trauma informed journey from self judgment to self leadership
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-rose-200 p-6 mb-8">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold text-gray-900">Your Progress</h3>
              <span className="text-sm font-medium text-rose-700">
                {completedDays.size} of 30 Days Complete
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-rose-500 to-pink-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <span className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-rose-700 font-bold">1</span>
                </span>
                Phase 1 — Physiological Safety & Softening (Days 1–10)
              </h2>
              <p className="text-gray-600 mb-4 ml-13">Teaching your nervous system that it is safe to be kind to yourself.</p>
              <div className="space-y-3">
                {dailyPractices.slice(0, 10).map((practice) => (
                  <div
                    key={practice.day}
                    onClick={() => toggleDay(practice.day)}
                    className={`cursor-pointer border-2 rounded-lg p-4 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-white border-gray-200 hover:border-rose-300'
                    }`}
                  >
                    <div className="flex items-start">
                      <CheckCircle2
                        className={`mt-1 mr-3 flex-shrink-0 ${
                          completedDays.has(practice.day)
                            ? 'text-green-600 fill-green-600'
                            : 'text-gray-300'
                        }`}
                        size={24}
                      />
                      <div className="flex-grow">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold text-gray-900">Day {practice.day}</span>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryColor(practice.category)}`}>
                            {getCategoryIcon(practice.category)}
                            <span className="ml-1.5">{practice.category}</span>
                          </span>
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">{practice.activity}</h4>
                        <p className="text-gray-700 text-sm mb-2">{practice.practice}</p>
                        <p className="text-xs text-gray-600 italic bg-amber-50 p-2 rounded">
                          <strong>Trauma-Informed:</strong> {practice.notes}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <span className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-rose-700 font-bold">2</span>
                </span>
                Phase 2 — Narrative Re Parenting & Flexibility (Days 11–20)
              </h2>
              <p className="text-gray-600 mb-4 ml-13">Working with the parts of you that feel unworthy or broken.</p>
              <div className="space-y-3">
                {dailyPractices.slice(10, 20).map((practice) => (
                  <div
                    key={practice.day}
                    onClick={() => toggleDay(practice.day)}
                    className={`cursor-pointer border-2 rounded-lg p-4 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-white border-gray-200 hover:border-rose-300'
                    }`}
                  >
                    <div className="flex items-start">
                      <CheckCircle2
                        className={`mt-1 mr-3 flex-shrink-0 ${
                          completedDays.has(practice.day)
                            ? 'text-green-600 fill-green-600'
                            : 'text-gray-300'
                        }`}
                        size={24}
                      />
                      <div className="flex-grow">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold text-gray-900">Day {practice.day}</span>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryColor(practice.category)}`}>
                            {getCategoryIcon(practice.category)}
                            <span className="ml-1.5">{practice.category}</span>
                          </span>
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">{practice.activity}</h4>
                        <p className="text-gray-700 text-sm mb-2">{practice.practice}</p>
                        <p className="text-xs text-gray-600 italic bg-amber-50 p-2 rounded">
                          <strong>Trauma-Informed:</strong> {practice.notes}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <span className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-rose-700 font-bold">3</span>
                </span>
                Phase 3 — Embodied Self Leadership (Days 21–30)
              </h2>
              <p className="text-gray-600 mb-4 ml-13">Moving from treating yourself kindly to living as a compassionate person.</p>
              <div className="space-y-3">
                {dailyPractices.slice(20, 30).map((practice) => (
                  <div
                    key={practice.day}
                    onClick={() => toggleDay(practice.day)}
                    className={`cursor-pointer border-2 rounded-lg p-4 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-white border-gray-200 hover:border-rose-300'
                    }`}
                  >
                    <div className="flex items-start">
                      <CheckCircle2
                        className={`mt-1 mr-3 flex-shrink-0 ${
                          completedDays.has(practice.day)
                            ? 'text-green-600 fill-green-600'
                            : 'text-gray-300'
                        }`}
                        size={24}
                      />
                      <div className="flex-grow">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold text-gray-900">Day {practice.day}</span>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryColor(practice.category)}`}>
                            {getCategoryIcon(practice.category)}
                            <span className="ml-1.5">{practice.category}</span>
                          </span>
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">{practice.activity}</h4>
                        <p className="text-gray-700 text-sm mb-2">{practice.practice}</p>
                        <p className="text-xs text-gray-600 italic bg-amber-50 p-2 rounded">
                          <strong>Trauma-Informed:</strong> {practice.notes}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      </ChallengeAccessWrapper>
    );
  }

  return (
    <ChallengeAccessWrapper challengeId="self-compassion" onNavigate={onNavigate}>
    <div className="bg-gradient-to-b from-rose-50 to-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <button
          onClick={() => onNavigate?.('challenges')}
          className="flex items-center text-rose-700 hover:text-rose-900 mb-8 transition-colors"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to All Challenges
        </button>

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-rose-500 to-pink-500 rounded-full mb-6">
            <Heart className="text-white" size={40} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            The Self-Compassion Integration Lab
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto italic">
            A 30 day trauma informed journey from self judgment to self leadership
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-rose-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Mission</h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              To transition from self-judgment to "Self-Leadership," nurturing the neurological window of change opened by your journey. This lab is designed for integration following psychedelic experiences, using evidence-based practices rooted in IFS, ACT, polyvagal theory, and compassion research.
            </p>
            <div className="bg-amber-50 border-l-4 border-amber-400 p-6 rounded">
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Guiding Principles</h3>
              <div className="space-y-2 text-gray-700">
                <p><strong>The 10% Rule:</strong> If an activity feels too much, do just 10% of it.</p>
                <p><strong>No "Shoulds":</strong> Self-compassion cannot be forced. If you skip a day, the most compassionate act is to forgive yourself for skipping it.</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-rose-100 to-pink-100 rounded-lg border border-rose-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-rose-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">30-Day Structure</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-4 mt-4">
              <div className="bg-white rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Phase 1: Physiological Safety & Softening</h3>
                <p className="text-sm text-gray-600">Days 1–10 - Teaching your nervous system that it is safe to be kind to yourself</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Phase 2: Narrative Re Parenting & Flexibility</h3>
                <p className="text-sm text-gray-600">Days 11–20 - Working with the parts of you that feel unworthy or broken</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Phase 3: Embodied Self Leadership</h3>
                <p className="text-sm text-gray-600">Days 21–30 - Moving from treating yourself kindly to living as a compassionate person</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">What This Lab Offers</h2>
            <div className="space-y-3">
              <div className="flex items-start">
                <CheckCircle2 className="text-rose-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Evidence-based practices from IFS, ACT, polyvagal theory, and compassion research</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-rose-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Trauma-informed approaches that honor your nervous system and internal parts</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-rose-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Daily practices across body, mind, spirit, community, nature, and lifestyle domains</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-rose-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Progressive structure from physiological safety to embodied self-leadership</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Who This Is For</h2>
            <div className="space-y-3 text-gray-700">
              <p>✓ Anyone integrating insights from psychedelic journeys who struggles with self-judgment</p>
              <p>✓ People working to heal harsh inner critics and cultivate self-compassion</p>
              <p>✓ Those wanting to move from "treating" themselves kindly to embodying self-leadership</p>
              <p>✓ Anyone seeking trauma-informed practices grounded in neuroscience and IFS</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-rose-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">What's Inside: A Sneak Peek</h2>
            <p className="text-gray-700 text-center mb-8 max-w-2xl mx-auto">
              Here's a preview of the first few activities to give you a feel for the journey ahead:
            </p>
            <div className="space-y-4 max-w-3xl mx-auto">
              {dailyPractices.slice(0, 3).map((practice, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl p-6 border-2 border-rose-200 hover:border-rose-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getCategoryColor(practice.category)}`}>
                      {getCategoryIcon(practice.category)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-rose-700">Day {practice.day}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(practice.category)}`}>
                          {practice.category}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{practice.activity}</h3>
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

          <div className="bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Begin Your Journey to Self-Leadership?
            </h2>
            <p className="text-lg text-rose-50 mb-6">
              Start your 30-day practice of transitioning from self-judgment to self-compassion.
            </p>
            <div className="flex justify-center">
              <button
                onClick={() => setShowChallenge(true)}
                className="bg-white text-rose-700 font-semibold px-8 py-3 rounded-lg hover:bg-rose-50 transition-colors"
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
