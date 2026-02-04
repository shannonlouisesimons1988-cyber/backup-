import { Compass, Calendar, CheckCircle2, ArrowLeft, Brain, Users, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';
import { BackButton } from '../../components/BackButton';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';

interface KnowingSelfChallengeProps {
  onNavigate?: (page: string) => void;
}

interface DailyPractice {
  day: number;
  category: 'Mind' | 'Body' | 'Spirit' | 'Relationships' | 'Lifestyle' | 'Nature' | 'Integration' | 'Synthesis' | 'Sustaining Action' | 'Completion & Joy';
  practice: string;
}

const dailyPractices: DailyPractice[] = [
  { day: 1, category: 'Mind', practice: 'Insight Mapping - Write down the top 3-5 insights or "aha moments" from your experience. For each, complete the sentence: "My authentic self knows that..."' },
  { day: 2, category: 'Body', practice: 'Somatic Check-In - Set a timer for 10 minutes. Sit or lie down and simply notice any sensations in your body without judgment. Where do you feel calm? Where do you feel tension?' },
  { day: 3, category: 'Spirit', practice: 'Value Visualization - Based on your insights, identify your top three core values (e.g., freedom, connection, creativity). Spend 5 minutes visualizing yourself living fully in alignment with one of these values today.' },
  { day: 4, category: 'Relationships', practice: 'Authentic "No" or "Yes" - Practice setting one small, authentic boundary, or making one genuine request. This might be saying "no" to an extra chore or "yes" to a call with a supportive friend.' },
  { day: 5, category: 'Lifestyle', practice: 'Morning Habit Anchor - Choose one small, authentic action (e.g., stretching, drinking water, sitting in silence) that aligns with your new self, and commit to doing it right after you wake up.' },
  { day: 6, category: 'Nature', practice: 'Mindful Nature Walk - Spend 15 minutes outdoors, focusing on only one sense (e.g., only the sounds, or only the colors). This grounds you in the present reality of your surroundings.' },
  { day: 7, category: 'Integration', practice: 'Gentle Day - Review your week\'s notes. Write one sentence about what it felt like to show up as your authentic self.' },
  { day: 8, category: 'Mind', practice: 'Re-Writing the Story - Identify one limiting belief about yourself that surfaced (e.g., "I am not enough"). Write down 5 pieces of evidence that contradict it, transforming it into an authentic, positive statement (e.g., "I am a person in progress, and I am worthy now").' },
  { day: 9, category: 'Body', practice: 'Expressive Dance - Put on music that speaks to your soul (not just for exercise) and allow your body to move freely for 10-15 minutes, expressing an emotion or insight without judgment.' },
  { day: 10, category: 'Spirit', practice: 'Letter to Your Younger Self - Write a letter to your past self from the perspective of your authentic, integrated self, offering compassion, wisdom, and reassurance about your journey.' },
  { day: 11, category: 'Relationships', practice: 'Share an Insight - Confide a small, non-threatening insight or feeling from your experience with one trusted, safe person. Practice being truly seen.' },
  { day: 12, category: 'Lifestyle', practice: 'Authentic Self-Care - Replace one habitual coping mechanism (e.g., scrolling, overworking) with a genuinely nourishing activity that your body or mind is asking for (e.g., napping, reading, preparing a mindful meal).' },
  { day: 13, category: 'Nature', practice: 'Nature\'s Metaphor - Find an object in nature (a rock, a tree, a flower) that symbolizes your current growth or challenge. Journal about why this object is a fitting metaphor for your authentic journey.' },
  { day: 14, category: 'Integration', practice: 'Gentle Day - Re-read your letter from Day 10. Write down one action you are going to take next week to honor the wisdom you shared.' },
  { day: 15, category: 'Mind', practice: 'Perspective Flip - Take a recent challenge or conflict and intentionally write about it from two radically different perspectives (e.g., the other person\'s, or the highest/most compassionate part of yourself).' },
  { day: 16, category: 'Body', practice: 'Grounding Practice - Learn and practice a simple Grounding Technique like 5-4-3-2-1 or a safe, light-touch butterfly hug to self-regulate when feeling overwhelmed.' },
  { day: 17, category: 'Spirit', practice: 'Creative Expression - Create something—a drawing, a piece of music, a poem, a collage—that attempts to capture the feeling of your most profound insight. Focus on the process, not the product.' },
  { day: 18, category: 'Relationships', practice: 'Compassionate Communication - Choose a person with whom you have minor tension. Write down what you need to say to them, focusing on "I feel..." statements related to your authentic self and core values. You do not have to send it.' },
  { day: 19, category: 'Lifestyle', practice: 'Schedule Alignment - Look at your schedule for the next week. Block out 30 minutes for a non-negotiable activity that allows you to be your most authentic self (e.g., playing music, reading, alone time).' },
  { day: 20, category: 'Nature', practice: 'Awe and Wonder - Spend at least 10 minutes observing something vast—the sky, the ocean, or a large field. Simply notice the sense of awe and your place within that vastness.' },
  { day: 21, category: 'Integration', practice: 'Gentle Day - What are the top 3 authentic changes you\'ve made to your actions this week?' },
  { day: 22, category: 'Mind', practice: 'Authentic Self Journaling - Write a journal entry as your fully integrated, authentic self, six months from now. Describe your day, how you feel, and how you interact with the world.' },
  { day: 23, category: 'Body', practice: 'Holistic Energy Scan - Assess your food, sleep, and movement habits. Choose one small, health-promoting habit that you can commit to for the next 7 days, as an act of authentic self-respect.' },
  { day: 24, category: 'Spirit', practice: 'Create an Anchor Ritual - Establish a simple, daily ritual (e.g., lighting a candle, 3 deep breaths, repeating a mantra) that grounds you in your spiritual insights and authentic identity.' },
  { day: 25, category: 'Relationships', practice: 'Integration Circle - Seek out a safe, supportive community (online or in-person integration group, a trusted friend, or your therapist) to discuss your journey and your authentic changes.' },
  { day: 26, category: 'Lifestyle', practice: 'Conscious Consumption - Commit to 24 hours of only consuming media that is genuinely nourishing or necessary. Note what you usually turn to and what emotion that consumption is designed to avoid.' },
  { day: 27, category: 'Nature', practice: 'Give Back to Nature - Perform a small act of service for the natural world—pick up litter, tend a plant, or leave a respectful offering (like water for birds). This shifts the relationship from consumption to reciprocity.' },
  { day: 28, category: 'Synthesis', practice: 'Authenticity Statement - Write a one-paragraph "Authenticity Statement" that encapsulates your core values, your insights, and your commitment to your integrated self moving forward.' },
  { day: 29, category: 'Sustaining Action', practice: 'The Next 90 Days - Choose three key practices from the last 28 days (one Mind/Spirit, one Body/Nature, one Relationships/Lifestyle) that you will commit to for the next 90 days.' },
  { day: 30, category: 'Completion & Joy', practice: 'Authentic Reward - Choose an experience or gift that truly honors your 30-day commitment to authenticity. This should be an experience, not just a material purchase (e.g., a day trip to nature, a massage, 4 hours of pure, guilt-free play).' },
];

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Mind': return <Brain size={18} />;
    case 'Body': return <Sparkles size={18} />;
    case 'Relationships': return <Users size={18} />;
    case 'Spirit': return <Compass size={18} />;
    default: return <CheckCircle2 size={18} />;
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Mind': return 'bg-teal-100 text-teal-700 border-teal-200';
    case 'Body': return 'bg-cyan-100 text-cyan-700 border-cyan-200';
    case 'Spirit': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'Relationships': return 'bg-rose-100 text-rose-700 border-rose-200';
    case 'Lifestyle': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Nature': return 'bg-green-100 text-green-700 border-green-200';
    case 'Integration': return 'bg-gray-100 text-gray-700 border-gray-200';
    case 'Synthesis': return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'Sustaining Action': return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'Completion & Joy': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    default: return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

export function KnowingSelfChallenge({ onNavigate }: KnowingSelfChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay } = useChallengeProgress('knowing-self', 'Knowing Self Challenge');


  if (showChallenge) {
    return (
      <ChallengeAccessWrapper challengeId="knowing-self" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-teal-50 to-white min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <button
              onClick={() => setShowChallenge(false)}
              className="flex items-center text-teal-700 hover:text-teal-900 transition-colors"
            >
              <ArrowLeft size={20} className="mr-2" />
              Back to Overview
            </button>
          </div>

          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full mb-6">
              <Compass className="text-white" size={40} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              30-Day Knowing Self Journey
            </h1>
            <div className="bg-gradient-to-r from-teal-100 to-cyan-100 rounded-lg border border-teal-200 p-6 max-w-3xl mx-auto mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Mission</h2>
              <p className="text-gray-700 leading-relaxed">
                To reconnect with your authentic self through guided reflection and gentle exploration, helping you understand who you are beneath trauma, expectations, and coping patterns.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-teal-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Week 1: Grounding and Core Values (Days 1–7)</h2>
              <p className="text-gray-700 mb-6">Begin your journey by establishing clarity about who you are and what matters most to you.</p>
              <div className="space-y-4">
                {dailyPractices.slice(0, 7).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-4 rounded-lg border-2 transition-all ${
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
                        <p className="text-gray-700">{practice.practice}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-teal-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Week 2: Expression and Embodiment (Days 8–14)</h2>
              <p className="text-gray-700 mb-6">Move from knowing to expressing your authentic self through creative and embodied practices.</p>
              <div className="space-y-4">
                {dailyPractices.slice(7, 14).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-4 rounded-lg border-2 transition-all ${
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
                        <p className="text-gray-700">{practice.practice}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-teal-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Week 3: Deepening and Aligned Action (Days 15–21)</h2>
              <p className="text-gray-700 mb-6">Deepen your practice and begin taking aligned action from your authentic center.</p>
              <div className="space-y-4">
                {dailyPractices.slice(14, 21).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-4 rounded-lg border-2 transition-all ${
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
                        <p className="text-gray-700">{practice.practice}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-teal-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Week 4: Integration and Sustained Authenticity (Days 22–30)</h2>
              <p className="text-gray-700 mb-6">Integrate your learning and create sustainable practices for living authentically.</p>
              <div className="space-y-4">
                {dailyPractices.slice(21, 30).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-4 rounded-lg border-2 transition-all ${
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
                        <p className="text-gray-700">{practice.practice}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-lg shadow-lg p-8 text-center">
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
                Keep going! Each day brings you closer to your authentic self.
              </p>
            </div>
          </div>
        </div>
      </div>
      </ChallengeAccessWrapper>
    );
  }

  return (
    <ChallengeAccessWrapper challengeId="knowing-self" onNavigate={onNavigate}>
    <div className="bg-gradient-to-b from-teal-50 to-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full mb-6">
            <Compass className="text-white" size={40} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Knowing Self Challenge
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            30 days of self-discovery to help you understand who you are beneath the noise
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-teal-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              Many of us lose touch with who we really are beneath trauma, expectations, and coping patterns. This challenge helps you reconnect with your authentic self through guided reflection and gentle exploration.
            </p>
            <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">What You'll Gain</h3>
            <div className="space-y-3">
              <div className="flex items-start">
                <CheckCircle2 className="text-teal-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Daily prompts to explore your values, needs, and desires</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-teal-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Tools to distinguish your voice from others'</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-teal-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Practices to reconnect with your intuition</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-teal-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Reflections on identity, purpose, and authenticity</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-teal-100 to-cyan-100 rounded-lg border border-teal-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-teal-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">Course Structure</h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              Each day includes one small practice designed to help you reconnect with your authentic self.
            </p>
            <div className="bg-white rounded-lg p-6 mt-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 1: Grounding and Core Values (Days 1–7)</h3>
                <p className="text-gray-700 text-sm">Building awareness of who you are and what matters most to you</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 2: Expression and Embodiment (Days 8–14)</h3>
                <p className="text-gray-700 text-sm">Moving from knowing to expressing your authentic self</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 3: Deepening and Aligned Action (Days 15–21)</h3>
                <p className="text-gray-700 text-sm">Taking aligned action from your authentic center</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 4: Integration and Sustained Authenticity (Days 22–30)</h3>
                <p className="text-gray-700 text-sm">Creating sustainable practices for living authentically</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Who This Is For</h2>
            <div className="space-y-3 text-gray-700">
              <p>✓ Anyone who feels disconnected from themselves</p>
              <p>✓ People questioning their identity or life direction</p>
              <p>✓ Those recovering from people-pleasing patterns</p>
              <p>✓ Anyone seeking deeper self-awareness</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-lg border border-teal-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">What Makes This Challenge Different</h2>
            <p className="text-gray-700 text-center text-lg">
              Unlike generic self-help programs, this challenge is trauma-informed, evidence-based, person-centred, and integration-specific.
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
                  className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl p-6 border-2 border-teal-200 hover:border-teal-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getCategoryColor(practice.category)}`}>
                      {getCategoryIcon(practice.category)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-teal-700">Day {practice.day}</span>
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

          <div className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Meet Yourself Again?
            </h2>
            <p className="text-lg text-teal-50 mb-6">
              Start the journey of self-discovery today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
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
