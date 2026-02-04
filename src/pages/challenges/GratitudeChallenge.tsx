import { Sparkles, Calendar, CheckCircle2, ArrowLeft, Brain, Heart, Users, Compass, Leaf, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { BackButton } from '../../components/BackButton';
import { ChallengeAccessWrapper } from '../../components/ChallengeAccessWrapper';
import { useChallengeProgress } from '../../hooks/useChallengeProgress';

interface GratitudeChallengeProps {
  onNavigate?: (page: string) => void;
}

interface DailyPractice {
  day: number;
  activity: string;
  focusArea: string;
  goal: string;
}

const dailyPractices: DailyPractice[] = [
  { day: 1, activity: 'The "Three Good Things" Check-in', focusArea: 'Mind (Journaling)', goal: 'Write down 3 different things you are genuinely grateful for from today and briefly explain why. Focus on small, present-moment items (e.g., the taste of coffee, a moment of calm).' },
  { day: 2, activity: 'Grateful for Survival', focusArea: 'Self-Gratitude', goal: 'Instead of focusing on accomplishments, reflect on one way your body or mind kept you safe or helped you make it through a hard time. Thank that part of yourself for its effort.' },
  { day: 3, activity: 'Insight Translation', focusArea: 'Mind (Insight Integration)', goal: 'Choose one key insight from your psychedelic experience (e.g., "I need more peace"). Write a letter of gratitude to the part of you that received this wisdom.' },
  { day: 4, activity: 'Gratitude Body Scan', focusArea: 'Body (Sensing Safety)', goal: 'Find a comfortable position. Slowly scan your body, not to fix or change, but to notice any part that feels neutral or safe. Silently thank that part for holding your experience.' },
  { day: 5, activity: 'Gratitude for the "Nots"', focusArea: 'Mind (Reframing)', goal: 'Write down 3 negative things that did not happen today or this week (e.g., "I\'m grateful the rain held off," "I\'m grateful I didn\'t lose my temper"). This is a gentle way to notice peace.' },
  { day: 6, activity: 'Gratitude Collage/Vision Board', focusArea: 'Creative Expression', goal: 'Find 3-5 images (physical or digital) that represent what you feel grateful for right now—a safe space, a beloved pet, a natural scene. Reflect on the positive emotions they evoke.' },
  { day: 7, activity: 'Gratitude Meditation', focusArea: 'Rest & Stillness', goal: 'Listen to a guided gratitude meditation or simply focus on your breath. On the inhale, think "I am here." On the exhale, think "I am grateful."' },

  { day: 8, activity: 'Gratitude Walk/Mindful Movement', focusArea: 'Body (Movement)', goal: 'Take a slow walk or spend 5 minutes stretching. Focus on the simple capability of your body to move, breathe, or hold itself. Thank your feet, lungs, or hands.' },
  { day: 9, activity: 'Gratitude Water Ritual', focusArea: 'Lifestyle (Ritual)', goal: 'Before drinking water, pause and genuinely thank it. Reflect on its importance for life and health, connecting it to a lesson of sustenance or care from your journey.' },
  { day: 10, activity: 'Mindful Meal Gratitude', focusArea: 'Body (Sustenance)', goal: 'Before a meal, choose one element (a fruit, a spice, the act of cooking) and trace its origins back to the earth or the person who prepared it. Savor the flavor, offering a moment of true appreciation.' },
  { day: 11, activity: 'Grateful Cleanse', focusArea: 'Lifestyle (Order)', goal: 'Tidy one small area (a desk drawer, a bedside table). As you put each item away, think, "I am grateful to have this and a place to put it."' },
  { day: 12, activity: 'Awe-Based Gratitude', focusArea: 'Body (Sensory)', goal: 'Use one of your senses (sight, touch, smell) to find something in your environment that evokes awe or wonder. Stay with the feeling for a minute and note your gratitude for the capacity to feel this.' },
  { day: 13, activity: 'Grateful for Rest', focusArea: 'Lifestyle (Self-Care)', goal: 'Dedicate an extra 15 minutes to calming self-care—a nap, a warm drink, a bath. Verbally thank yourself for prioritizing this fundamental need.' },
  { day: 14, activity: 'Integration Action', focusArea: 'Review & Plan', goal: 'Review the past week. Choose one grateful feeling you experienced and identify one simple, small action you can take next week to actively reinforce it.' },

  { day: 15, activity: 'Immediate Verbal Thank You', focusArea: 'Relationships (Expressing)', goal: 'Express a genuine "thank you" to someone you see today—a partner, a cashier, a colleague—for something specific they did. Make eye contact and mean it.' },
  { day: 16, activity: 'Gratitude for the Taken-for-Granted', focusArea: 'Community (The Unseen)', goal: 'Reflect on a service or item you use daily (electricity, a road, public transport). Write down three people or roles (engineers, drivers, sanitation workers) you are grateful for who make it possible.' },
  { day: 17, activity: 'The Gratitude Letter (Unsent)', focusArea: 'Relationships (Distant/Past)', goal: 'Write a detailed letter to someone—past or present—who has impacted your life for the better, even if the relationship is complex. You don\'t need to send it; the value is in the reflection.' },
  { day: 18, activity: 'Grateful for Open Loops (Optional)', focusArea: 'Relationships (Repair)', goal: 'Gently reflect on one relationship that feels unresolved. If safe, identify one small act of appreciation or kindness you can offer to yourself or the other person to create a moment of peace.' },
  { day: 19, activity: 'Small Act of Kindness', focusArea: 'Community (Reciprocity)', goal: 'Do a small favour or act of appreciation for someone without expecting anything in return. This could be holding a door, leaving a kind note, or simply listening actively.' },
  { day: 20, activity: 'Grateful Witnessing', focusArea: 'Relationships (Active Listening)', goal: 'Spend time with a loved one. Your only goal is to listen without interrupting or planning your response. Feel grateful for the presence and connection.' },
  { day: 21, activity: 'Savoring Connection', focusArea: 'Review & Savor', goal: 'Recall a moment of genuine connection or appreciation from this week. Write down the story and savor the good feelings it brings up.' },

  { day: 22, activity: 'Gratitude for the Natural World', focusArea: 'Nature (Presence)', goal: 'Spend 10 minutes observing one element of nature—a tree, the clouds, a small flower. Write down 5 specific details you are grateful to notice about it.' },
  { day: 23, activity: 'Gratitude for Your Gifts', focusArea: 'Spirit (Purpose)', goal: 'List 3-5 of your positive qualities, skills, or talents that you are grateful for. Reflect on how these gifts allow you to contribute to your life or the world.' },
  { day: 24, activity: 'Gratitude for Life\'s Givens', focusArea: 'Spirit (Meaning)', goal: 'Reflect on big philosophical questions (life, death, meaning) that arose during your journey. Write one sentence expressing gratitude for the mystery or the opportunity to explore it.' },
  { day: 25, activity: 'Active Gratitude for the Earth', focusArea: 'Nature (Stewardship)', goal: 'Take one small action to care for your immediate natural environment (e.g., pick up one piece of litter, water a plant, learn the name of a local bird).' },
  { day: 26, activity: 'Gratitude for Music', focusArea: 'Spirit (Transcendence)', goal: 'Listen to music that was significant during your experience or that brings you peace. Write down what you are grateful for that this art form can evoke in you.' },
  { day: 27, activity: 'Gratitude for Future Clarity', focusArea: 'Lifestyle (Future Self)', goal: 'Based on your insights, write a note to your "Future Self" thanking them for taking the steps needed to live a more integrated life.' },
  { day: 28, activity: 'Review the Insights', focusArea: 'Reflection', goal: 'Look back at your journals/notes from Days 3, 14, and 21. What is the most significant insight you\'ve translated into action, and what are you most grateful for about that change?' },

  { day: 29, activity: 'The Gratitude Anchor', focusArea: 'Embodied Gratitude', goal: 'Find a small, smooth object (a stone, a coin, a token). This is your Gratitude Anchor. Carry it with you. Touch it 3 times today and pause to think of something you are grateful for in that moment.' },
  { day: 30, activity: 'Sustaining Gratitude', focusArea: 'Commitment & Celebration', goal: 'Write down one gratitude practice (e.g., nightly journaling, gratitude walk) that you will commit to maintaining for the next 30 days. Celebrate completing the challenge with a loving ritual (e.g., a special meal, a long nature sit).' },
];

const getFocusIcon = (focus: string) => {
  if (focus.includes('Mind')) return <Brain size={18} />;
  if (focus.includes('Body')) return <Heart size={18} />;
  if (focus.includes('Relationships') || focus.includes('Community')) return <Users size={18} />;
  if (focus.includes('Spirit')) return <Compass size={18} />;
  if (focus.includes('Nature')) return <Leaf size={18} />;
  if (focus.includes('Creative') || focus.includes('Reflection') || focus.includes('Review')) return <BookOpen size={18} />;
  return <Sparkles size={18} />;
};

const getFocusColor = (focus: string) => {
  if (focus.includes('Mind')) return 'bg-blue-50 text-blue-700 border-blue-200';
  if (focus.includes('Body')) return 'bg-rose-50 text-rose-700 border-rose-200';
  if (focus.includes('Relationships') || focus.includes('Community')) return 'bg-pink-50 text-pink-700 border-pink-200';
  if (focus.includes('Spirit')) return 'bg-violet-50 text-violet-700 border-violet-200';
  if (focus.includes('Nature')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (focus.includes('Lifestyle')) return 'bg-amber-50 text-amber-700 border-amber-200';
  if (focus.includes('Self-Gratitude') || focus.includes('Embodied')) return 'bg-teal-50 text-teal-700 border-teal-200';
  if (focus.includes('Creative') || focus.includes('Reflection') || focus.includes('Review')) return 'bg-slate-50 text-slate-700 border-slate-200';
  return 'bg-green-50 text-green-700 border-green-200';
};

export function GratitudeChallenge({ onNavigate }: GratitudeChallengeProps = {}) {
  const [showChallenge, setShowChallenge] = useState(false);
  const { completedDays, toggleDay } = useChallengeProgress('gratitude', 'Gratitude Challenge');

  if (showChallenge) {
    return (
      <ChallengeAccessWrapper challengeId="gratitude" onNavigate={onNavigate}>
        <div className="bg-gradient-to-b from-green-50 to-white min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <button
              onClick={() => setShowChallenge(false)}
              className="flex items-center text-green-700 hover:text-green-900 transition-colors"
            >
              <ArrowLeft size={20} className="mr-2" />
              Back to Overview
            </button>
          </div>

          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mb-6">
              <Sparkles className="text-white" size={40} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              30-Day Gratitude Challenge
            </h1>
            <div className="bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg border border-green-200 p-6 max-w-3xl mx-auto mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Mission</h2>
              <p className="text-gray-700 leading-relaxed">
                To help you harness the power of gratitude to deepen your psychedelic integration, strengthen resilience, and cultivate genuine appreciation for yourself, others, and the world around you.
              </p>
            </div>
          </div>

          <div className="space-y-12">
            <div className="bg-white rounded-lg shadow-sm border border-green-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 1: Mind & Self-Compassion (Days 1-7)</h2>
              <p className="text-gray-600 mb-6">
                This week emphasises mindful awareness, self-compassion, and creating space to recognise insights from your psychedelic experience. Learn to notice and appreciate the good alongside the challenging.
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(0, 7).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-green-300'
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
                        <p className="text-gray-700">{practice.goal}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-green-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 2: Body & Lifestyle (Days 8-14)</h2>
              <p className="text-gray-600 mb-6">
                This week emphasizes action and embodiment, connecting gratitude to physical well-being and consistent, supportive habits. Experience appreciation through your senses and daily rituals.
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(7, 14).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-green-300'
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
                        <p className="text-gray-700">{practice.goal}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-green-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 3: Relationships & Community (Days 15-21)</h2>
              <p className="text-gray-600 mb-6">
                This week focuses on applying gratitude outwards to heal, strengthen bonds, and connect with the world around you. Discover the power of appreciation in relationships and community.
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(14, 21).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-green-300'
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
                        <p className="text-gray-700">{practice.goal}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-green-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Week 4: Spirit & Nature (Days 22-28)</h2>
              <p className="text-gray-600 mb-6">
                This week focuses on connecting to a sense of meaning, purpose, and the broader world. Explore gratitude for the natural world, your gifts, and life's deeper mysteries.
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(21, 28).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-green-300'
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
                        <p className="text-gray-700">{practice.goal}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-green-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Final Days: Embodied & Sustained Practice (Days 29-30)</h2>
              <p className="text-gray-600 mb-6">
                These final days focus on cementing gratitude as a sustainable part of your daily life. Create anchors and commitments for ongoing practice.
              </p>
              <div className="space-y-4">
                {dailyPractices.slice(28, 30).map((practice) => (
                  <div
                    key={practice.day}
                    className={`p-5 rounded-lg border-2 transition-all ${
                      completedDays.has(practice.day)
                        ? 'bg-green-50 border-green-300'
                        : 'bg-gray-50 border-gray-200 hover:border-green-300'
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
                        <p className="text-gray-700">{practice.goal}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg shadow-lg p-8 text-center">
              <h2 className="text-2xl font-bold mb-3">
                Progress: {completedDays.size} of 30 Days Complete
              </h2>
              <div className="w-full bg-green-400 rounded-full h-3 mb-4">
                <div
                  className="bg-white h-3 rounded-full transition-all duration-500"
                  style={{ width: `${(completedDays.size / 30) * 100}%` }}
                ></div>
              </div>
              <p className="text-green-50">
                Gratitude is not about denying difficulty—it's about expanding your capacity to hold both the challenging and the beautiful. Let this practice be gentle, authentic, and deeply nourishing.
              </p>
            </div>
          </div>
        </div>
      </div>
      </ChallengeAccessWrapper>
    );
  }

  return (
    <ChallengeAccessWrapper challengeId="gratitude" onNavigate={onNavigate}>
      <div className="bg-gradient-to-b from-green-50 to-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mb-6">
            <Sparkles className="text-white" size={40} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Psychedelic Integration: Gratitude in Action
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            30 Days to Cultivate Genuine Appreciation and Deepen Your Integration
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-green-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Overview</h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              Gratitude isn't about toxic positivity or pretending everything is fine. It's about training your brain to notice the good alongside the hard. This challenge helps you build that muscle gently and authentically, using practices specifically designed to support psychedelic integration. Research shows that gratitude practices can strengthen the positive insights gained from psychedelic experiences, improve emotional regulation, and foster deeper connections with yourself and others.
            </p>
            <h3 className="text-xl font-semibold text-gray-900 mb-4 mt-6">What You'll Gain</h3>
            <div className="space-y-3">
              <div className="flex items-start">
                <CheckCircle2 className="text-green-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Daily practices to notice and appreciate what's good in your life</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-green-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Tools to reframe negative thought patterns with authenticity</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-green-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Somatic and relational gratitude practices to deepen integration</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-green-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Connection to nature, purpose, and meaning through appreciation</p>
              </div>
              <div className="flex items-start">
                <CheckCircle2 className="text-green-600 mr-3 mt-1 flex-shrink-0" size={20} />
                <p className="text-gray-700">Sustainable gratitude habits for long-term well-being</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg border border-green-200 p-8">
            <div className="flex items-center mb-4">
              <Calendar className="text-green-700 mr-3" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">Course Phases</h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              This challenge is divided into four weeks plus two final integration days, each focusing on a core area of grateful living. Each day includes one practice designed to help you authentically appreciate your experience.
            </p>
            <div className="bg-white rounded-lg p-6 mt-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 1: Mind & Self-Compassion (Days 1-7)</h3>
                <p className="text-gray-700 text-sm">Mindful awareness, self-compassion, and recognizing insights from your journey</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 2: Body & Lifestyle (Days 8-14)</h3>
                <p className="text-gray-700 text-sm">Embodied gratitude, sensory appreciation, and sustainable daily habits</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 3: Relationships & Community (Days 15-21)</h3>
                <p className="text-gray-700 text-sm">Expressing appreciation, healing connections, and community engagement</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Week 4: Spirit & Nature (Days 22-28)</h3>
                <p className="text-gray-700 text-sm">Connecting to meaning, purpose, the natural world, and transcendence</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Final Days: Sustained Practice (Days 29-30)</h3>
                <p className="text-gray-700 text-sm">Creating anchors and commitments for ongoing gratitude practice</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Who This Is For</h2>
            <div className="space-y-3 text-gray-700">
              <p>✓ Anyone wanting to deepen psychedelic insights through appreciation</p>
              <p>✓ People stuck in negative thought patterns seeking authentic reframing</p>
              <p>✓ Those wanting to strengthen connections with themselves and others</p>
              <p>✓ Individuals seeking trauma-informed gratitude practices</p>
              <p>✓ Anyone wanting to cultivate lasting contentment and resilience</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">What Makes This Challenge Different</h2>
            <p className="text-gray-700 text-center text-lg">
              Unlike generic gratitude journals, this challenge is integration-specific, trauma-informed, and honors the full spectrum of your experience—both light and shadow.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-green-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">What's Inside: A Sneak Peek</h2>
            <p className="text-gray-700 text-center mb-8 max-w-2xl mx-auto">
              Here's a preview of the first few activities to give you a feel for the journey ahead:
            </p>
            <div className="space-y-4 max-w-3xl mx-auto">
              {dailyPractices.slice(0, 3).map((practice, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-green-200 hover:border-green-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getFocusColor(practice.focusArea)}`}>
                      {getFocusIcon(practice.focusArea)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-green-700">Day {practice.day}</span>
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
            <p className="text-center text-mist-700 mt-8 italic">
              ...and 27 more days of carefully designed practices to support your integration
            </p>
          </div>

          <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg shadow-lg p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Shift Your Perspective?
            </h2>
            <p className="text-lg text-green-50 mb-6">
              Start cultivating authentic appreciation—one gentle practice at a time.
            </p>
            <div className="flex justify-center">
              <button
                onClick={() => setShowChallenge(true)}
                className="bg-white text-green-700 font-semibold px-8 py-3 rounded-lg hover:bg-green-50 transition-colors"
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
