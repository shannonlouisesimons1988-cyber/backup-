import { Users, Calendar, CheckCircle2, Heart, Brain, Shield, MessageCircle, Eye } from 'lucide-react';
import { useState } from 'react';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';
import { BackButton } from '../../components/BackButton';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';

interface SocialConnectionChallengeProps {
  onNavigate?: (page: string) => void;
  onBack?: () => void;
}

interface DailyPractice {
  day: number;
  week: string;
  activity: string;
  description: string;
  category: 'Inner Work' | 'Awareness' | 'Outward Action' | 'Deepening' | 'Integration';
}

const dailyPractices: DailyPractice[] = [
  // Week 1: Reconnecting With Yourself (Inner Safety First)
  {
    day: 1,
    week: 'Week 1 — Reconnecting With Yourself',
    activity: 'Notice Your Social Energy',
    description: 'Gently reflect: What types of interactions nourish me, and which drain me? No need to change anything — just notice.',
    category: 'Inner Work'
  },
  {
    day: 2,
    week: 'Week 1 — Reconnecting With Yourself',
    activity: 'A Moment of Self-Compassion',
    description: 'Place a hand on your chest or belly. Offer yourself a kind phrase like: "I\'m allowed to move at my own pace."',
    category: 'Inner Work'
  },
  {
    day: 3,
    week: 'Week 1 — Reconnecting With Yourself',
    activity: 'Identify One Supportive Person',
    description: 'Think of someone who feels safe, steady, or kind. You don\'t need to contact them yet.',
    category: 'Inner Work'
  },
  {
    day: 4,
    week: 'Week 1 — Reconnecting With Yourself',
    activity: 'Explore Your Boundaries',
    description: 'What helps you feel safe in relationships? What feels like too much? Write down 2–3 gentle boundaries.',
    category: 'Inner Work'
  },
  {
    day: 5,
    week: 'Week 1 — Reconnecting With Yourself',
    activity: 'A Small Act of Self-Care',
    description: 'Connection begins with resourcing. Do something that soothes your nervous system.',
    category: 'Inner Work'
  },
  {
    day: 6,
    week: 'Week 1 — Reconnecting With Yourself',
    activity: 'Reflect on Past Moments of Connection',
    description: 'Recall a time you felt understood or supported. Notice what made it meaningful.',
    category: 'Inner Work'
  },
  {
    day: 7,
    week: 'Week 1 — Reconnecting With Yourself',
    activity: 'Rest Day',
    description: 'Integration day. No tasks. Let your system settle.',
    category: 'Integration'
  },

  // Week 2: Gentle Outward Awareness
  {
    day: 8,
    week: 'Week 2 — Gentle Outward Awareness',
    activity: 'Make Eye Contact With Someone Safe',
    description: 'A barista, neighbour, or stranger. Just a moment — nothing more.',
    category: 'Awareness'
  },
  {
    day: 9,
    week: 'Week 2 — Gentle Outward Awareness',
    activity: 'Offer a Silent Kind Thought',
    description: 'Choose someone you see today and think: "May you be well."',
    category: 'Awareness'
  },
  {
    day: 10,
    week: 'Week 2 — Gentle Outward Awareness',
    activity: 'Notice Your Body in Social Spaces',
    description: 'How does your body respond in a shop, café, or public place? No judgement — just awareness.',
    category: 'Awareness'
  },
  {
    day: 11,
    week: 'Week 2 — Gentle Outward Awareness',
    activity: 'Send a Low-Pressure Message',
    description: 'A simple "thinking of you" or emoji is enough.',
    category: 'Outward Action'
  },
  {
    day: 12,
    week: 'Week 2 — Gentle Outward Awareness',
    activity: 'Engage in Micro-Connection',
    description: 'Hold a door, smile, or say thank you. Tiny gestures count.',
    category: 'Outward Action'
  },
  {
    day: 13,
    week: 'Week 2 — Gentle Outward Awareness',
    activity: 'Reflect on What Connection Means to You',
    description: 'What does "connection" feel like in your body? Warmth? Softness? Tension? Curiosity?',
    category: 'Awareness'
  },
  {
    day: 14,
    week: 'Week 2 — Gentle Outward Awareness',
    activity: 'Rest Day',
    description: 'Let your system breathe.',
    category: 'Integration'
  },

  // Week 3: Building Safe, Intentional Connection
  {
    day: 15,
    week: 'Week 3 — Building Safe, Intentional Connection',
    activity: 'Reach Out to Your Safe Person',
    description: 'A short message, voice note, or shared meme. Keep it light.',
    category: 'Outward Action'
  },
  {
    day: 16,
    week: 'Week 3 — Building Safe, Intentional Connection',
    activity: 'Share Something Small About Your Day',
    description: 'A photo, a thought, a moment. Practice being seen in a low-stakes way.',
    category: 'Outward Action'
  },
  {
    day: 17,
    week: 'Week 3 — Building Safe, Intentional Connection',
    activity: 'Ask Someone a Gentle Question',
    description: 'Something simple like: "How\'s your week going?" Stay within your comfort zone.',
    category: 'Outward Action'
  },
  {
    day: 18,
    week: 'Week 3 — Building Safe, Intentional Connection',
    activity: 'Practice Receiving',
    description: 'If someone compliments you or offers help, pause and let it land.',
    category: 'Awareness'
  },
  {
    day: 19,
    week: 'Week 3 — Building Safe, Intentional Connection',
    activity: 'Engage in a Shared Activity',
    description: 'A walk, a coffee, a game, or even a shared online moment.',
    category: 'Outward Action'
  },
  {
    day: 20,
    week: 'Week 3 — Building Safe, Intentional Connection',
    activity: 'Notice Your Needs in Connection',
    description: 'Do you need more space? More closeness? More clarity? Write down what you discover.',
    category: 'Awareness'
  },
  {
    day: 21,
    week: 'Week 3 — Building Safe, Intentional Connection',
    activity: 'Rest Day',
    description: 'Let the week integrate.',
    category: 'Integration'
  },

  // Week 4: Deepening Connection With Choice & Care
  {
    day: 22,
    week: 'Week 4 — Deepening Connection With Choice & Care',
    activity: 'Express Appreciation',
    description: 'Tell someone one small thing you value about them. It can be subtle and simple.',
    category: 'Deepening'
  },
  {
    day: 23,
    week: 'Week 4 — Deepening Connection With Choice & Care',
    activity: 'Practice Vulnerability (Gently)',
    description: 'Share a small truth about how you\'re feeling. Choose someone who feels safe.',
    category: 'Deepening'
  },
  {
    day: 24,
    week: 'Week 4 — Deepening Connection With Choice & Care',
    activity: 'Strengthen a Boundary',
    description: 'Say no, ask for space, or clarify a need. Boundaries support connection — they don\'t harm it.',
    category: 'Deepening'
  },
  {
    day: 25,
    week: 'Week 4 — Deepening Connection With Choice & Care',
    activity: 'Engage in Active Listening',
    description: 'In your next conversation, focus on listening without rushing to respond.',
    category: 'Deepening'
  },
  {
    day: 26,
    week: 'Week 4 — Deepening Connection With Choice & Care',
    activity: 'Connect With Community',
    description: 'Join a group, forum, class, or online space that aligns with your interests. Just observe if you prefer.',
    category: 'Outward Action'
  },
  {
    day: 27,
    week: 'Week 4 — Deepening Connection With Choice & Care',
    activity: 'Reflect on Your Growth',
    description: 'What has shifted in your comfort, awareness, or relational patterns?',
    category: 'Integration'
  },
  {
    day: 28,
    week: 'Week 4 — Deepening Connection With Choice & Care',
    activity: 'Rest Day',
    description: 'Let your nervous system settle.',
    category: 'Integration'
  },

  // Week 5: Integration & Sustainable Connection
  {
    day: 29,
    week: 'Week 5 — Integration & Sustainable Connection',
    activity: 'Choose One Connection Practice to Keep',
    description: 'A message, a walk, a weekly check-in — something that feels doable.',
    category: 'Integration'
  },
  {
    day: 30,
    week: 'Week 5 — Integration & Sustainable Connection',
    activity: 'Celebrate Your Effort',
    description: 'Acknowledge the courage it takes to explore connection. You\'ve moved with intention, care, and self-respect.',
    category: 'Integration'
  }
];

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Inner Work': return <Heart size={18} />;
    case 'Awareness': return <Eye size={18} />;
    case 'Outward Action': return <MessageCircle size={18} />;
    case 'Deepening': return <Users size={18} />;
    case 'Integration': return <Brain size={18} />;
    default: return <Shield size={18} />;
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Inner Work': return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'Awareness': return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Outward Action': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Deepening': return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Integration': return 'bg-slate-50 text-slate-700 border-slate-200';
    default: return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};

export function SocialConnectionChallenge({ onNavigate }: SocialConnectionChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay, loading } = useChallengeProgress('social-connection', 'Social Connection Challenge');


  if (showChallenge) {
    return (
      <ChallengeAccessWrapper challengeId="social-connection" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-blue-50 to-white min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <button
            onClick={() => setShowChallenge(false)}
            className="flex items-center text-blue-700 hover:text-blue-900 mb-8 transition-colors"
          >
            <Users size={20} className="mr-2" />
            Back to Overview
          </button>

          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full mb-6">
              <Users className="text-white" size={40} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              30-Day Social Connection Challenge
            </h1>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto">
              A gentle, trauma-informed journey into connection, belonging, and relational safety.
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <p className="text-gray-800 leading-relaxed">
              <strong>Social connection doesn't have to be loud, extroverted, or overwhelming.</strong> It can be quiet, intentional, and paced in a way that honours your nervous system. This challenge is designed to help you explore connection in small, manageable steps — whether you're rebuilding trust, expanding your social world, or simply wanting to feel less alone.
            </p>
            <p className="text-gray-800 mt-4 font-medium">
              Move slowly. Skip days if needed. Let this be a soft exploration, not a performance.
            </p>
          </div>

          <div className="space-y-6">
            {dailyPractices.reduce((acc, practice, index) => {
              const isNewWeek = index === 0 || practice.week !== dailyPractices[index - 1].week;

              if (isNewWeek) {
                acc.push(
                  <div key={`week-${practice.day}`} className="bg-gradient-to-r from-blue-100 to-cyan-100 rounded-lg p-6 mt-8">
                    <h2 className="text-2xl font-bold text-gray-900">{practice.week}</h2>
                  </div>
                );
              }

              acc.push(
                <div
                  key={practice.day}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <button
                          onClick={() => toggleDay(practice.day)}
                          disabled={loading}
                          className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                            completedDays.has(practice.day)
                              ? 'bg-blue-600 border-blue-600'
                              : 'border-gray-300 hover:border-blue-400'
                          }`}
                        >
                          {completedDays.has(practice.day) && (
                            <CheckCircle2 className="text-white" size={16} />
                          )}
                        </button>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">
                            Day {practice.day} — {practice.activity}
                          </h3>
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border mt-2 ${getCategoryColor(practice.category)}`}>
                            {getCategoryIcon(practice.category)}
                            {practice.category}
                          </span>
                        </div>
                      </div>
                      <p className="text-gray-700 leading-relaxed ml-9">
                        {practice.description}
                      </p>
                    </div>
                  </div>
                </div>
              );

              return acc;
            }, [] as JSX.Element[])}
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-lg p-8 mt-12">
            <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              🌱 A Final Note
            </h3>
            <div className="space-y-3 text-gray-800">
              <p className="font-medium">Connection is not about quantity — it's about safety, resonance, and authenticity.</p>
              <p>You're allowed to move slowly.</p>
              <p>You're allowed to choose who enters your world.</p>
              <p>You're allowed to build connection in a way that honours your nervous system.</p>
            </div>
          </div>
        </div>
      </div>
      </ChallengeAccessWrapper>
    );
  }

  return (
    <ChallengeAccessWrapper challengeId="social-connection" onNavigate={onNavigate}>
    <div className="bg-gradient-to-b from-blue-50 to-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full mb-6">
            <Users className="text-white" size={40} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Social Connection Challenge
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            A gentle, trauma-informed journey into connection, belonging, and relational safety
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-blue-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">What This Challenge Offers</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Social connection doesn't have to be loud, extroverted, or overwhelming. It can be quiet, intentional, and paced in a way that honours your nervous system. This challenge helps you explore connection in small, manageable steps — whether you're rebuilding trust, expanding your social world, or simply wanting to feel less alone.
            </p>
            <div className="space-y-3 mt-6">
              <div className="flex items-start">
                <CheckCircle2 className="text-blue-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Low-pressure ways to reach out to others</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-blue-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Tools to understand your social energy and boundaries</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-blue-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Practices to deepen safe, authentic relationships</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-blue-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Gentle exercises that honor your nervous system</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-100 to-cyan-100 rounded-lg border border-blue-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-blue-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">30-Day Structure</h2>
            </div>
            <div className="bg-white rounded-lg p-6 mt-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 1: Reconnecting With Yourself</h3>
                <p className="text-gray-700 text-sm">Build inner safety before reaching outward. Notice your social energy and honor your boundaries.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 2: Gentle Outward Awareness</h3>
                <p className="text-gray-700 text-sm">Practice noticing connection in small, low-pressure ways without forcing anything.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 3: Building Safe, Intentional Connection</h3>
                <p className="text-gray-700 text-sm">Expand your relational world with choice and agency, always at your own pace.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 4: Deepening Connection With Choice & Care</h3>
                <p className="text-gray-700 text-sm">Support meaningful, sustainable connection while strengthening boundaries.</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 5: Integration & Sustainable Connection</h3>
                <p className="text-gray-700 text-sm">Celebrate your growth and choose practices to carry forward.</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Who This Is For</h2>
            <div className="space-y-3 text-gray-700">
              <p>✓ Anyone feeling isolated or lonely</p>
              <p>✓ People rebuilding trust in relationships</p>
              <p>✓ Those who want deeper, more authentic connections</p>
              <p>✓ Anyone exploring connection after trauma or psychedelic experiences</p>
              <p>✓ People learning to honor their social energy and boundaries</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-blue-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">What's Inside: A Sneak Peek</h2>
            <p className="text-gray-700 text-center mb-8 max-w-2xl mx-auto">
              Here's a preview of the first few activities to give you a feel for the journey ahead:
            </p>
            <div className="space-y-4 max-w-3xl mx-auto">
              {dailyPractices.slice(0, 3).map((practice, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 border-2 border-blue-200 hover:border-blue-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getCategoryColor(practice.category)}`}>
                      {getCategoryIcon(practice.category)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-blue-700">Day {practice.day}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(practice.category)}`}>
                          {practice.category}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{practice.activity}</h3>
                      <p className="text-gray-700 text-sm leading-relaxed">{practice.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-center text-gray-700 mt-8 italic">
              ...and 27 more days of carefully designed practices to support your integration
            </p>
          </div>

          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Feel Less Alone?
            </h2>
            <p className="text-lg text-blue-50 mb-6">
              Start building connections that feel safe, meaningful, and sustainable.
            </p>
            <div className="flex justify-center">
              <button
                onClick={() => setShowChallenge(true)}
                className="bg-white text-blue-700 font-semibold px-8 py-3 rounded-lg hover:bg-blue-50 transition-colors"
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
