import { Heart, Calendar, CheckCircle2, ArrowLeft, Brain, Sparkles, Users, Leaf, Home } from 'lucide-react';
import { useState } from 'react';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';
import { BackButton } from '../../components/BackButton';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';

interface FindingJoyChallengeProps {
  onNavigate?: (page: string) => void;
}

interface DailyPractice {
  day: number;
  category: 'Mind' | 'Spirit' | 'Relationships' | 'Body' | 'Nature' | 'Lifestyle' | 'All';
  activity: string;
  practice: string;
  notes: string;
}

const dailyPractices: DailyPractice[] = [
  // Week 1: Insight and Self-Compassion (Mind & Spirit Focus)
  {
    day: 1,
    category: 'Mind',
    activity: 'Define Your Relational Insight',
    practice: 'Journal about the single most important insight you had regarding your family/friends. Write it as a clear, present-tense intention (e.g., "I communicate with an open heart").',
    notes: 'Journaling allows for safe, self-paced reflection. Focus on present-tense to embody the change.'
  },
  {
    day: 2,
    category: 'Spirit',
    activity: 'Gratitude Meditation',
    practice: 'Spend 5 minutes in meditation, focusing on a friend or family member you feel great love for. Let the feeling of gratitude wash over your body.',
    notes: 'Mindfulness/Meditation builds emotional regulation. Focusing on positive feelings is grounding and safe.'
  },
  {
    day: 3,
    category: 'Relationships',
    activity: 'Micro-Affirmation',
    practice: 'Send a one-sentence text to a family member or friend today that is a simple, genuine compliment or expression of care.',
    notes: 'Small, intentional action to practice emotional connection without pressure.'
  },
  {
    day: 4,
    category: 'Body',
    activity: 'Loving-Kindness Body Scan',
    practice: 'Do a 10-minute body scan meditation, internally offering phrases of loving-kindness ("May I be safe," "May I be happy") to yourself first.',
    notes: 'Somatic practice ensures self-connection and safety are prioritized before connecting externally.'
  },
  {
    day: 5,
    category: 'Mind',
    activity: 'Identify a Values-Driven Action',
    practice: 'Review your Day 1 insight. What is one small, specific action you could take this week that aligns with that insight? (e.g., if the insight was about patience, the action is "I will pause for three seconds before responding").',
    notes: 'ACT (Acceptance and Commitment Therapy) principle: Linking actions to core values.'
  },
  {
    day: 6,
    category: 'Nature',
    activity: 'Mindful Walk & Notice',
    practice: 'Take a 15-minute walk in nature. For three different natural objects, stop and consider how you might describe them to a loved one later.',
    notes: 'Nature connection is grounding. Sharing intention links the experience to relationships.'
  },
  {
    day: 7,
    category: 'Lifestyle',
    activity: 'Schedule a Self-Care Boundary',
    practice: 'Look at your week. Schedule a 30-minute block of "sacred time" for yourself. Recognizing your own needs is an act of love for those around you.',
    notes: 'Boundary setting promotes trust and prevents emotional burnout in relationships.'
  },

  // Week 2: Expression and Embodiment (Body & Relationships Focus)
  {
    day: 8,
    category: 'Relationships',
    activity: 'Practice "Non-Goal" Time',
    practice: 'Spend 15 minutes with a family member or friend (in person or on the phone) with absolutely no agenda or "problem-solving." Just be present.',
    notes: 'Focus on presence strengthens connection and avoids performance pressure.'
  },
  {
    day: 9,
    category: 'Body',
    activity: 'Creative Expression (Non-Verbal)',
    practice: 'Draw, paint, or sculpt a symbol that represents the quality of love you want to bring to your relationships. No judgment on the art\'s quality!',
    notes: 'Creative expression is a safe, non-verbal way to process complex feelings and somatic experience.'
  },
  {
    day: 10,
    category: 'Mind',
    activity: '"Third Person" Reflection',
    practice: 'Write a journal entry about a recent relational challenge, but write it as a third-person observer. This can create emotional distance and clarity.',
    notes: 'Cognitive reframing/distancing can reduce emotional intensity and hyperarousal.'
  },
  {
    day: 11,
    category: 'Nature',
    activity: '"Ground and Grow" Practice',
    practice: 'Stand outside barefoot (if possible) for 5 minutes. Imagine roots growing down from your feet (Grounding). Then, think of a specific quality (like patience) you want to grow for a loved one.',
    notes: 'Somatic grounding is a core trauma-informed tool; adding intention anchors the insight.'
  },
  {
    day: 12,
    category: 'Spirit',
    activity: 'Ritual of Intention',
    practice: 'Light a candle or sit in a quiet space. Verbalize your intention for love and patience in your main relationships. Let the flame or silence hold the intention.',
    notes: 'Creating ritual provides structure and meaning, supporting spiritual integration.'
  },
  {
    day: 13,
    category: 'Lifestyle',
    activity: 'A Meal of Presence',
    practice: 'Plan and share a meal with a loved one where all phones are put away for the entire duration. Focus on truly tasting the food and listening to the conversation.',
    notes: 'Mindful living promotes deeper connection by eliminating distractions.'
  },
  {
    day: 14,
    category: 'Relationships',
    activity: 'The "Active Listening" Challenge',
    practice: 'In a conversation today, focus 100% on the other person. Only respond after you\'ve repeated their main point internally, ensuring you truly heard them.',
    notes: 'Active listening is an evidence-based communication skill for relational healing.'
  },

  // Week 3: Compassionate Action (Relationships & Lifestyle Focus)
  {
    day: 15,
    category: 'Mind',
    activity: 'Identify the Conflict Story',
    practice: 'Write down the "story" you tell yourself about a difficult relationship. Next, write one alternative, compassionate interpretation of that person\'s actions.',
    notes: 'Challenging core beliefs and narratives is a key part of cognitive integration.'
  },
  {
    day: 16,
    category: 'Relationships',
    activity: 'The "Thank You" Letter',
    practice: 'Write (but don\'t necessarily send) a short letter to a person in your life expressing deep, unreserved thanks for a specific quality they possess.',
    notes: 'Focusing on the positive shifts relational perspective and releases appreciation.'
  },
  {
    day: 17,
    category: 'Body',
    activity: 'Somatic Check-in on Boundaries',
    practice: 'Before an interaction with a family member, take three deep breaths. Notice where in your body you feel tension. Use this feeling as a gentle signal to reinforce a healthy boundary if needed.',
    notes: 'Trauma-sensitive practice: Body awareness aids in nervous system regulation and self-protection.'
  },
  {
    day: 18,
    category: 'Lifestyle',
    activity: '"Clutter Clearing" for Connection',
    practice: 'Tidy a small, visible area of your home. Recognize that clearing physical space also clears mental and emotional space for others.',
    notes: 'Behavioral activation and a clean environment can reduce stress and improve mood, benefiting relationships.'
  },
  {
    day: 19,
    category: 'Spirit',
    activity: 'Connect to Ancestry',
    practice: 'Reflect on a positive, loving quality passed down to you from your family. Write it down and commit to expressing that quality today.',
    notes: 'Meaning-making and lineage work can foster a deeper sense of belonging and connectedness.'
  },
  {
    day: 20,
    category: 'Relationships',
    activity: 'Plan a Shared Joy',
    practice: 'Plan an enjoyable, low-stress activity for you and a friend/family member. The activity itself is less important than the act of caring enough to plan it.',
    notes: 'Prioritizing shared positive experiences builds relational resilience.'
  },
  {
    day: 21,
    category: 'Nature',
    activity: 'Find Your Resilience Metaphor',
    practice: 'Find a plant, tree, or rock in nature that represents strength or resilience. Take a photo and share it with a friend, describing why it reminds you of your capacity for love.',
    notes: 'Nature metaphors provide distance from difficult feelings and inspire growth.'
  },

  // Week 4: Integration and Sustained Change (All Domains)
  {
    day: 22,
    category: 'Body',
    activity: 'Trauma-Informed Tapping',
    practice: 'Use a gentle, rhythmic tap on your chest or arms while repeating a self-soothing phrase like, "I am safe, I am loved."',
    notes: 'Self-soothing and bilateral stimulation are grounding and aid nervous system regulation.'
  },
  {
    day: 23,
    category: 'Mind',
    activity: 'Review and Consolidate',
    practice: 'Look back at your journals/notes from the last three weeks. Write down three core lessons learned about yourself and your relationships.',
    notes: 'Reflection and consolidation turn scattered insights into coherent, actionable narratives.'
  },
  {
    day: 24,
    category: 'Relationships',
    activity: 'Offer Repair',
    practice: 'If there is a small, unresolved conflict, commit to making a simple, non-defensive apology for your part in the interaction ("I\'m sorry I interrupted you earlier").',
    notes: 'Relational repair is vital for long-term trust and connection.'
  },
  {
    day: 25,
    category: 'Lifestyle',
    activity: 'Digital Detox (Relational Focus)',
    practice: 'Dedicate a full evening to keeping your phone in a drawer. Use that time to engage completely with the people you are physically with.',
    notes: 'Creating technology boundaries improves quality of attention and connection.'
  },
  {
    day: 26,
    category: 'Spirit',
    activity: 'Listen to Integration Music',
    practice: 'Listen to music that strongly reminds you of the emotional breakthroughs of your psychedelic experience. Let the insights re-emerge and write down any fresh thoughts.',
    notes: 'Music is a powerful emotional cue and tool for accessing non-ordinary states for safe reflection.'
  },
  {
    day: 27,
    category: 'Nature',
    activity: 'Gift of Beauty',
    practice: 'Find a beautiful, natural object (a flower, a smooth stone) and give it to a friend or family member, sharing why you picked it for them.',
    notes: 'Intentional gifting is a concrete act of love and connection to the natural world.'
  },
  {
    day: 28,
    category: 'Mind',
    activity: 'Create Your Integration Mantra',
    practice: 'Develop a short, positive phrase that summarizes your commitment to love and healthy relationships (e.g., "Love is an action," or "I choose presence"). Repeat it 10 times.',
    notes: 'Mantra work reinforces new cognitive patterns and beliefs.'
  },

  // Final Days: Planning for the Future
  {
    day: 29,
    category: 'Relationships',
    activity: 'The Next 30-Day Plan',
    practice: 'Identify one Relationship and one Lifestyle change from this month that you commit to continuing for the next 30 days.',
    notes: 'Sustained commitment is how insights become habits and lasting change.'
  },
  {
    day: 30,
    category: 'All',
    activity: 'Celebrate and Share',
    practice: 'Write a final journal entry celebrating your progress. Then, contact your therapist, integration coach, or trusted friend to briefly share the most impactful positive change you\'ve made this month.',
    notes: 'External validation and community support are crucial for maintaining integration and growth.'
  },
];

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Mind': return <Brain size={18} />;
    case 'Spirit': return <Sparkles size={18} />;
    case 'Relationships': return <Users size={18} />;
    case 'Body': return <Heart size={18} />;
    case 'Nature': return <Leaf size={18} />;
    case 'Lifestyle': return <Home size={18} />;
    case 'All': return <Sparkles size={18} />;
    default: return <Heart size={18} />;
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Mind': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Spirit': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'Relationships': return 'bg-pink-100 text-pink-700 border-pink-200';
    case 'Body': return 'bg-rose-100 text-rose-700 border-rose-200';
    case 'Nature': return 'bg-green-100 text-green-700 border-green-200';
    case 'Lifestyle': return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'All': return 'bg-orange-100 text-orange-700 border-orange-200';
    default: return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

export function FindingJoyChallenge({ onNavigate }: FindingJoyChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay } = useChallengeProgress('finding-joy', 'Finding Joy Challenge');


  if (showChallenge) {
    const progress = (completedDays.size / 30) * 100;

    return (
      <ChallengeAccessWrapper challengeId="finding-joy" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-orange-50 to-white min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <button
            onClick={() => setShowChallenge(false)}
            className="flex items-center text-orange-700 hover:text-orange-900 mb-8 transition-colors"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Overview
          </button>

          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Integration Challenge: Deepening Love and Connection
            </h1>
            <p className="text-xl text-gray-700">
              Track your 30-day journey of relational healing and integration
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-orange-200 p-6 mb-8">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold text-gray-900">Your Progress</h3>
              <span className="text-sm font-medium text-orange-700">
                {completedDays.size} of 30 Days Complete
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-orange-500 to-red-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <span className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-orange-700 font-bold">1</span>
                </span>
                Week 1: Insight and Self-Compassion
              </h2>
              <p className="text-gray-600 mb-4 ml-13">Mind & Spirit Focus</p>
              <div className="space-y-3">
                {dailyPractices.slice(0, 7).map((practice) => (
                  <div
                    key={practice.day}
                    onClick={() => toggleDay(practice.day)}
                    className={`cursor-pointer border-2 rounded-lg p-4 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-white border-gray-200 hover:border-orange-300'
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
                <span className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-orange-700 font-bold">2</span>
                </span>
                Week 2: Expression and Embodiment
              </h2>
              <p className="text-gray-600 mb-4 ml-13">Body & Relationships Focus</p>
              <div className="space-y-3">
                {dailyPractices.slice(7, 14).map((practice) => (
                  <div
                    key={practice.day}
                    onClick={() => toggleDay(practice.day)}
                    className={`cursor-pointer border-2 rounded-lg p-4 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-white border-gray-200 hover:border-orange-300'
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
                <span className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-orange-700 font-bold">3</span>
                </span>
                Week 3: Compassionate Action
              </h2>
              <p className="text-gray-600 mb-4 ml-13">Relationships & Lifestyle Focus</p>
              <div className="space-y-3">
                {dailyPractices.slice(14, 21).map((practice) => (
                  <div
                    key={practice.day}
                    onClick={() => toggleDay(practice.day)}
                    className={`cursor-pointer border-2 rounded-lg p-4 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-white border-gray-200 hover:border-orange-300'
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
                <span className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-orange-700 font-bold">4</span>
                </span>
                Week 4: Integration and Sustained Change
              </h2>
              <p className="text-gray-600 mb-4 ml-13">All Domains</p>
              <div className="space-y-3">
                {dailyPractices.slice(21, 28).map((practice) => (
                  <div
                    key={practice.day}
                    onClick={() => toggleDay(practice.day)}
                    className={`cursor-pointer border-2 rounded-lg p-4 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-white border-gray-200 hover:border-orange-300'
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
                <span className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-orange-700 font-bold">✓</span>
                </span>
                Final Days: Planning for the Future
              </h2>
              <div className="space-y-3">
                {dailyPractices.slice(28, 30).map((practice) => (
                  <div
                    key={practice.day}
                    onClick={() => toggleDay(practice.day)}
                    className={`cursor-pointer border-2 rounded-lg p-4 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-white border-gray-200 hover:border-orange-300'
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
    <ChallengeAccessWrapper challengeId="finding-joy" onNavigate={onNavigate}>
    <div className="bg-gradient-to-b from-orange-50 to-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 rounded-full mb-6">
            <Heart className="text-white" size={40} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Integration Challenge: Deepening Love and Connection
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            A 30-day trauma-informed journey to integrate insights and deepen your capacity for authentic connection
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-orange-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">What This Challenge Offers</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              This integration challenge helps you translate insights into lasting change in your relationships. Through evidence-based, trauma-informed practices, you'll develop deeper self-compassion, enhance emotional expression, and create more meaningful connections with loved ones.
            </p>
            <div className="space-y-3 mt-6">
              <div className="flex items-start">
                <CheckCircle2 className="text-orange-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Daily practices rooted in ACT, IFS, and somatic therapy</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-orange-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Trauma-sensitive approaches to relational healing</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-orange-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Integration of psychedelic insights into daily life</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-orange-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Practices across mind, body, spirit, nature, and lifestyle domains</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-orange-100 to-red-100 rounded-lg border border-orange-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-orange-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">30-Day Structure</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div className="bg-white rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Week 1: Insight and Self-Compassion</h3>
                <p className="text-sm text-gray-600">Mind & Spirit Focus - Foundation of self-understanding and loving-kindness</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Week 2: Expression and Embodiment</h3>
                <p className="text-sm text-gray-600">Body & Relationships Focus - Non-verbal expression and somatic practices</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Week 3: Compassionate Action</h3>
                <p className="text-sm text-gray-600">Relationships & Lifestyle Focus - Practicing new relational patterns</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Week 4: Integration and Future</h3>
                <p className="text-sm text-gray-600">All Domains - Consolidating learning and planning sustained change</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Who This Is For</h2>
            <div className="space-y-3 text-gray-700">
              <p>✓ Anyone integrating insights from psychedelic experiences or therapy</p>
              <p>✓ People working to heal relational patterns and attachment wounds</p>
              <p>✓ Those seeking to deepen connection with family and friends</p>
              <p>✓ Anyone wanting to translate self-awareness into behavioural change</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-orange-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">What's Inside: A Sneak Peek</h2>
            <p className="text-gray-700 text-center mb-8 max-w-2xl mx-auto">
              Here's a preview of the first few activities to give you a feel for the journey ahead:
            </p>
            <div className="space-y-4 max-w-3xl mx-auto">
              {dailyPractices.slice(0, 3).map((practice, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-6 border-2 border-orange-200 hover:border-orange-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getCategoryColor(practice.category)}`}>
                      {getCategoryIcon(practice.category)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-orange-700">Day {practice.day}</span>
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
              ...and 25 more days of carefully designed practices to support your integration
            </p>
          </div>

          <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Deepen Your Capacity for Love?
            </h2>
            <p className="text-lg text-orange-50 mb-6">
              Begin your journey of integration and relational healing.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => setShowChallenge(true)}
                className="bg-white text-orange-700 font-semibold px-8 py-3 rounded-lg hover:bg-orange-50 transition-colors"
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
