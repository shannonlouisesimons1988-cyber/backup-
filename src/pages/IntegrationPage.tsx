import { useState } from 'react';
import { Compass, Brain, Heart, Sparkles, ChevronDown } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface IntegrationPageProps {
  onNavigate: (page: string) => void;
}

interface QuizResponse {
  question: string;
  answer: 'A' | 'B' | null;
}

export function IntegrationPage({ onNavigate }: IntegrationPageProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { user } = useAuth();
  const [quizResponses, setQuizResponses] = useState<QuizResponse[]>([
    { question: 'How does your chest feel?', answer: null },
    { question: 'Where is your focus?', answer: null },
    { question: 'If you had to speak to someone right now, how would it feel?', answer: null },
    { question: 'How are your hands?', answer: null },
    { question: 'Do you feel "too big" for your body (restless) or "too small" (shrunk)?', answer: null },
    { question: 'How does the light from this screen feel to your eyes?', answer: null },
    { question: 'Do you feel a sense of "loneliness" even if people are near?', answer: null },
    { question: 'When was the last time you moved your body (even just a stretch)?', answer: null },
    { question: 'How is your thirst/hunger?', answer: null },
    { question: 'Do you feel like you need "permission" to stop working/thinking?', answer: null },
  ]);
  const [quizResult, setQuizResult] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const handleQuizAnswer = (index: number, answer: 'A' | 'B') => {
    const updatedResponses = [...quizResponses];
    updatedResponses[index] = { ...updatedResponses[index], answer };
    setQuizResponses(updatedResponses);
  };

  const calculateQuizScore = () => {
    let score = 0;
    quizResponses.forEach(response => {
      if (response.answer === 'B') score += 1;
    });
    return score;
  };

  const submitQuiz = async () => {
    setIsSubmitting(true);
    const score = calculateQuizScore();
    const category = score >= 5 ? 'creative_connection' : 'gentle_shutdown';
    setQuizResult(category);

    if (user) {
      try {
        await supabase.from('integration_quiz_results').insert({
          user_id: user.id,
          quiz_type: 'how_am_i_right_now',
          responses: quizResponses,
          score,
          result_category: category,
        });
      } catch (error) {
        console.error('Error saving quiz results:', error);
      }
    }
    setIsSubmitting(false);
  };
  return (
    <div className="min-h-screen bg-gradient-to-b from-sand-50 via-white to-eucalyptus-50/20 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute top-20 left-10 w-72 h-72 bg-eucalyptus-400 rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-sand-300 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-1/2 w-80 h-80 bg-amber-300 rounded-full blur-3xl"></div>
      </div>

      <div className="relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <BackButton onNavigate={onNavigate} />
          <div className="text-center mb-20">
            <div className="inline-flex items-center justify-center mb-8">
              <Compass className="w-12 h-12 text-eucalyptus-600" strokeWidth={1.5} />
            </div>
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-light text-forest-900 mb-10 leading-tight tracking-tight">
              Post-Journey Integration
            </h1>
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto"></div>
          </div>

          <div className="space-y-16">
            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
              <p className="text-lg md:text-xl text-mist-700 leading-relaxed">
                Integration is where the real transformation happens — the slow, grounded work of translating insights into meaningful change. These prompts are designed to support emotional safety, grounding and compassionate self-reflection as you process your experience.
              </p>
            </div>

            <div className="space-y-3">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md">
                <button
                  onClick={() => toggleAccordion(0)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:ring-inset rounded-2xl"
                  aria-expanded={openIndex === 0}
                >
                  <span className="text-lg font-semibold text-slate-800 pr-4">
                    The MindAtlas Integration Framework: Bridging the Gap
                  </span>
                  <ChevronDown
                    className={`flex-shrink-0 text-eucalyptus-600 transition-transform duration-200 ${
                      openIndex === 0 ? 'rotate-180' : ''
                    }`}
                    size={24}
                  />
                </button>

                <div
                  className={`transition-all duration-300 ease-in-out ${
                    openIndex === 0 ? 'max-h-[60vh] opacity-100' : 'max-h-0 opacity-0'
                  }`}
                  style={{ overflowY: openIndex === 0 ? 'auto' : 'hidden', WebkitOverflowScrolling: 'touch' }}
                >
                  <div className="px-6 pb-5 pt-2">
                    <div className="bg-gradient-to-br from-eucalyptus-50/80 to-sand-50/80 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-eucalyptus-200/50 mb-12">
                      <h3 className="font-serif text-2xl font-medium text-forest-900 mb-6">What is Integration?</h3>
                      <p className="text-lg text-mist-700 leading-relaxed mb-6">
                        Integration is the process of taking the "peak" insights gathered during a journey and weaving them into the "plateau" of everyday life. Without integration, a profound experience remains just a memory; with it, that experience becomes a catalyst for permanent transformation.
                      </p>

                      <h3 className="font-serif text-2xl font-medium text-forest-900 mb-6 mt-10">Why is it Needed?</h3>
                      <p className="text-lg text-mist-700 leading-relaxed">
                        In the days following a significant experience, the brain is in a state of heightened neuroplasticity. This is a "window of opportunity" where the nervous system is more flexible. However, this state can also feel vulnerable or overwhelming. Our nurse-led integration provides the clinical container to ensure this energy is channeled into healing rather than confusion.
                      </p>
                    </div>

                    <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                      <h3 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 mb-10 text-center flex items-center justify-center gap-3">
                        <span className="text-3xl">🧱</span>
                        The Four Pillars of Integration
                      </h3>

                      <div className="space-y-10">
                        <div className="border-l-4 border-eucalyptus-400 pl-8">
                          <div className="flex items-start gap-4 mb-4">
                            <div className="bg-eucalyptus-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                              <Brain className="text-eucalyptus-700" size={24} strokeWidth={1.5} />
                            </div>
                            <div>
                              <h4 className="text-xl font-serif font-medium text-forest-900 mb-2">1. Mind (Cognitive Processing)</h4>
                              <p className="text-eucalyptus-700 font-medium mb-3">The Goal: Making sense of the "story."</p>
                            </div>
                          </div>
                          <p className="text-mist-700 leading-relaxed">
                            <span className="font-medium text-forest-900">How:</span> We look at the insights, symbols, or messages received. We use evidence-based psychological tools to deconstruct challenging moments and reframe them into actionable wisdom.
                          </p>
                        </div>

                        <div className="border-l-4 border-amber-400 pl-8">
                          <div className="flex items-start gap-4 mb-4">
                            <div className="bg-amber-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                              <Heart className="text-amber-700" size={24} strokeWidth={1.5} />
                            </div>
                            <div>
                              <h4 className="text-xl font-serif font-medium text-forest-900 mb-2">2. Body (Somatic Grounding)</h4>
                              <p className="text-amber-700 font-medium mb-3">The Goal: Moving the experience out of the head and into the nervous system.</p>
                            </div>
                          </div>
                          <p className="text-mist-700 leading-relaxed">
                            <span className="font-medium text-forest-900">How:</span> Using the Window of Tolerance. We focus on "bottom-up" regulation—breathwork, movement, and sensory grounding—to ensure the body feels safe enough to hold the new changes.
                          </p>
                        </div>

                        <div className="border-l-4 border-cyan-400 pl-8">
                          <div className="flex items-start gap-4 mb-4">
                            <div className="bg-cyan-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                              <Sparkles className="text-cyan-700" size={24} strokeWidth={1.5} />
                            </div>
                            <div>
                              <h4 className="text-xl font-serif font-medium text-forest-900 mb-2">3. Soul (Meaning & Purpose)</h4>
                              <p className="text-cyan-700 font-medium mb-3">The Goal: Reconnecting with your "Inner Compass."</p>
                            </div>
                          </div>
                          <p className="text-mist-700 leading-relaxed">
                            <span className="font-medium text-forest-900">How:</span> This is the "spiritual" or existential layer. We explore how your experience shifts your values, your sense of self, and your connection to the "greater whole."
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md">
                <button
                  onClick={() => toggleAccordion(4)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:ring-inset rounded-2xl"
                  aria-expanded={openIndex === 4}
                >
                  <span className="text-lg font-semibold text-slate-800 pr-4">
                    Integration as a Living Process
                  </span>
                  <ChevronDown
                    className={`flex-shrink-0 text-eucalyptus-600 transition-transform duration-200 ${
                      openIndex === 4 ? 'rotate-180' : ''
                    }`}
                    size={24}
                  />
                </button>

                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    openIndex === 4 ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="px-6 pb-5 pt-2">
                    <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                      <p className="text-lg text-mist-700 leading-relaxed mb-6">
                        Integration is not a linear journey with a fixed endpoint. It's an ongoing dialogue between your experience and your everyday life — a process of gradually translating insights into embodied understanding and meaningful action.
                      </p>
                      <p className="text-lg text-mist-700 leading-relaxed">
                        Return to these prompts as often as feels helpful. Your responses may deepen or shift over time, and that's exactly as it should be. Trust your own pace and wisdom in this process.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md">
                <button
                  onClick={() => toggleAccordion(5)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:ring-inset rounded-2xl"
                  aria-expanded={openIndex === 5}
                >
                  <span className="text-lg font-semibold text-slate-800 pr-4">
                    Ways to Integrate
                  </span>
                  <ChevronDown
                    className={`flex-shrink-0 text-eucalyptus-600 transition-transform duration-200 ${
                      openIndex === 5 ? 'rotate-180' : ''
                    }`}
                    size={24}
                  />
                </button>

                <div
                  className={`transition-all duration-300 ease-in-out ${
                    openIndex === 5 ? 'max-h-[60vh] opacity-100' : 'max-h-0 opacity-0'
                  }`}
                  style={{ overflowY: openIndex === 5 ? 'auto' : 'hidden', WebkitOverflowScrolling: 'touch' }}
                >
                  <div className="px-6 pb-5 pt-2">
                    <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50 space-y-8">
                      <div className="space-y-6">
                        <h3 className="text-2xl font-serif font-medium text-forest-900">Somatic Movement & Yoga (Physical Release)</h3>
                        <div className="space-y-4">
                          <p className="text-lg text-mist-700 leading-relaxed">
                            <span className="font-semibold text-forest-900">The Why:</span> Trauma and intensity are often "stored" in the muscles and fascia. Somatic exercise (like gentle shaking or trauma-sensitive yoga) helps complete the stress response cycle that may have been triggered.
                          </p>
                          <p className="text-lg text-mist-700 leading-relaxed">
                            <span className="font-semibold text-forest-900">The Human Approach:</span> You don't need a yoga mat. Just stand and slowly roll your shoulders, or gently shake your hands as if you are shaking off water. This tells your brain: "The event is over. I am safe to move now."
                          </p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h3 className="text-2xl font-serif font-medium text-forest-900">2. Music & Art Therapy (Non-Verbal Expression)</h3>
                        <div className="space-y-4">
                          <p className="text-lg text-mist-700 leading-relaxed">
                            <span className="font-semibold text-forest-900">The Why:</span> Sometimes the "thinking brain" (prefrontal cortex) is too tired to talk. Music and art bypass language and speak directly to the emotional brain (limbic system).
                          </p>
                          <p className="text-lg text-mist-700 leading-relaxed">
                            <span className="font-semibold text-forest-900">The Human Approach:</span> Put on a "safe" playlist. Don't analyze the lyrics; just feel the rhythm. If you feel like it, scribble on a piece of paper with no goal other than moving the pen.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h3 className="text-2xl font-serif font-medium text-forest-900">3. Journaling (Narrative Integration)</h3>
                        <div className="space-y-4">
                          <p className="text-lg text-mist-700 leading-relaxed">
                            <span className="font-semibold text-forest-900">The Why:</span> Writing engages the left hemisphere of the brain, helping to organize "floating" emotions into a linear story. This reduces the "charge" of the memory.
                          </p>
                          <p className="text-lg text-mist-700 leading-relaxed">
                            <span className="font-semibold text-forest-900">The Human Approach:</span> Try a "Brain Dump." Write for five minutes without stopping. Don't worry about spelling or making sense. You are just moving thoughts from your head to the paper.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h3 className="text-2xl font-serif font-medium text-forest-900">4. Sacred Service & Animals (Relational Anchors)</h3>
                        <div className="space-y-4">
                          <p className="text-lg text-mist-700 leading-relaxed">
                            <span className="font-semibold text-forest-900">The Why:</span> Trauma thrives in isolation. Connecting with animals or the community restores your "Social Engagement System."
                          </p>
                          <p className="text-lg text-mist-700 leading-relaxed">
                            <span className="font-semibold text-forest-900">The Human Approach:</span> Leave some water out for the birds, pick up a few pieces of rubbish on your walk, or simply sit with a pet. These acts of service remind you that you are a valuable part of a larger ecosystem.
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-sand-200 pt-8 mt-8">
                        <p className="text-lg text-mist-700 leading-relaxed italic">
                          This grounding tool is designed to be your "Emergency Brake." In the Mind Atlas framework, if a "part" of you feels overwhelmed or the emotional "charge" becomes too high, this routine helps you shift from a state of distress back into your Healthy Executive state.
                        </p>
                      </div>

                      <div className="bg-eucalyptus-50/50 rounded-2xl p-8 space-y-6">
                        <h3 className="text-2xl font-serif font-medium text-forest-900">The "Safe-Land" Grounding Tool</h3>
                        <p className="text-lg text-mist-700 leading-relaxed">
                          Use this whenever you feel "too far out" or if your heart rate begins to spike.
                        </p>

                        <div className="space-y-6">
                          <div>
                            <h4 className="text-xl font-semibold text-forest-900 mb-3">Step 1: Physical Interruption (The Break)</h4>
                            <p className="text-lg text-mist-700 leading-relaxed mb-3">
                              The moment you feel overwhelmed, change your physical state.
                            </p>
                            <ul className="space-y-2 text-lg text-mist-700 leading-relaxed ml-6">
                              <li className="list-disc"><span className="font-semibold">Open your eyes:</span> Look at the room around you.</li>
                              <li className="list-disc"><span className="font-semibold">Touch your "Grounding Object":</span> Pick up your stone, fidget, or the fabric of your blanket. Focus entirely on the texture—is it cold, smooth, or rough?</li>
                              <li className="list-disc"><span className="font-semibold">Take a "Sigh" Breath:</span> Inhale deeply through the nose, and let out a long, audible "haaaaa" through the mouth. This physically forces your nervous system to downregulate.</li>
                            </ul>
                          </div>

                          <div>
                            <h4 className="text-xl font-semibold text-forest-900 mb-3">Step 2: The "Atlas" Orientation (The Scan)</h4>
                            <p className="text-lg text-mist-700 leading-relaxed mb-3">
                              Re-anchor yourself in the present moment by acknowledging your surroundings. This tells your brain that you are in a safe room, not in the memory or the experience.
                            </p>
                            <ul className="space-y-2 text-lg text-mist-700 leading-relaxed ml-6">
                              <li className="list-disc">Name 3 things you can see (e.g., "I see the lamp, I see my pen, I see the window").</li>
                              <li className="list-disc">Name 2 things you can feel (e.g., "I feel my feet on the floor, I feel the chair against my back").</li>
                              <li className="list-disc">Name 1 thing you can hear (e.g., "I hear the hum of the fridge").</li>
                            </ul>
                          </div>

                          <div>
                            <h4 className="text-xl font-semibold text-forest-900 mb-3">Step 3: Affirm Choice (The Re-entry)</h4>
                            <p className="text-lg text-mist-700 leading-relaxed mb-3">
                              Remind yourself that you have Agency. In trauma-informed care, you are the one in control.
                            </p>
                            <ul className="space-y-2 text-lg text-mist-700 leading-relaxed ml-6">
                              <li className="list-disc">Say out loud or in your head: "I am in [Current Year]. I am in my room. I am safe, and I am in control of this process."</li>
                              <li className="list-disc">Decide: Do you want to take a 5-minute break, or are you finished for today? Both are successful outcomes.</li>
                            </ul>
                          </div>

                          <div className="bg-white rounded-xl p-6 mt-6">
                            <p className="text-lg text-mist-700 leading-relaxed">
                              <span className="font-semibold text-forest-900">Why this works:</span> Trauma lives in the emotional brain (limbic system). By naming objects and focusing on textures, you force your Prefrontal Cortex (the logical part of your brain) to "turn back on," which naturally dials down the emotional intensity.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h3 className="text-2xl font-serif font-medium text-forest-900">Trusted Connection: The Power of Being Seen</h3>
                        <p className="text-lg text-mist-700 leading-relaxed">
                          Healing doesn't happen in a vacuum. It happens in the presence of a "Safe Witness."
                        </p>
                        <div className="space-y-4">
                          <p className="text-lg text-mist-700 leading-relaxed">
                            <span className="font-semibold text-forest-900">The Clinical Why:</span> Social Engagement is the highest level of nervous system safety. Being around someone who doesn't judge you allows your "social engagement system" to come back online.
                          </p>
                          <p className="text-lg text-mist-700 leading-relaxed">
                            <span className="font-semibold text-forest-900">The Human Approach:</span> Reach out to a "safe person." You don't even have to talk about the experience. Sometimes just sitting on the couch in silence with a friend or having a cup of tea is the most profound integration there is.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h3 className="text-2xl font-serif font-medium text-forest-900">3. Sacred Service: Reclaiming Your Agency</h3>
                        <p className="text-lg text-mist-700 leading-relaxed">
                          One of the hardest parts of a difficult experience is feeling powerless. Giving back is a way to reclaim your power.
                        </p>
                        <div className="space-y-4">
                          <p className="text-lg text-mist-700 leading-relaxed">
                            <span className="font-semibold text-forest-900">The Clinical Why:</span> This is Altruistic Integration. By helping others, you move from a "victim" state to a "contributor" state, which boosts dopamine and creates a sense of purpose.
                          </p>
                          <p className="text-lg text-mist-700 leading-relaxed">
                            <span className="font-semibold text-forest-900">The Human Approach:</span> Start small and "low-stakes."
                          </p>
                          <ul className="space-y-2 text-lg text-mist-700 leading-relaxed ml-6">
                            <li className="list-disc"><span className="font-semibold">Picking up rubbish:</span> This is an act of "cleaning your environment," which mirrors cleaning your internal space.</li>
                            <li className="list-disc"><span className="font-semibold">Water for birds:</span> Providing for a creature smaller than yourself fosters a sense of gentleness and protection.</li>
                            <li className="list-disc"><span className="font-semibold">Community Volunteering:</span> It reminds you that you are a vital thread in a much larger tapestry.</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md">
                <button
                  onClick={() => toggleAccordion(6)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:ring-inset rounded-2xl"
                  aria-expanded={openIndex === 6}
                >
                  <span className="text-lg font-semibold text-slate-800 pr-4">
                    Unsure Where Next?
                  </span>
                  <ChevronDown
                    className={`flex-shrink-0 text-eucalyptus-600 transition-transform duration-200 ${
                      openIndex === 6 ? 'rotate-180' : ''
                    }`}
                    size={24}
                  />
                </button>

                <div
                  className={`transition-all duration-300 ease-in-out ${
                    openIndex === 6 ? 'max-h-[60vh] opacity-100' : 'max-h-0 opacity-0'
                  }`}
                  style={{ overflowY: openIndex === 6 ? 'auto' : 'hidden', WebkitOverflowScrolling: 'touch' }}
                >
                  <div className="px-6 pb-5 pt-2">
                    <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                      <h3 className="text-2xl md:text-3xl font-serif font-medium text-forest-900 mb-8 text-center">
                        The "How Am I Right Now?" Quiz
                      </h3>
                      <p className="text-lg text-mist-700 leading-relaxed mb-10 text-center">
                        Take a breath and answer these 10 questions to see what your next step should be.
                      </p>

                      <div className="space-y-6 mb-10">
                        {quizResponses.map((response, index) => (
                          <div key={index} className="bg-sand-50/50 rounded-xl p-6">
                            <p className="text-lg font-medium text-forest-900 mb-4">
                              {index + 1}. {response.question}
                            </p>
                            <select
                              value={response.answer || ''}
                              onChange={(e) => handleQuizAnswer(index, e.target.value as 'A' | 'B')}
                              className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent text-forest-900 bg-white"
                              aria-label={`Question ${index + 1}: ${response.question}`}
                            >
                              <option value="">Choose an answer (optional)</option>
                              {index === 0 && (
                                <>
                                  <option value="A">(A) Tight or like there's a heavy weight on it.</option>
                                  <option value="B">(B) Open or relatively neutral.</option>
                                </>
                              )}
                              {index === 1 && (
                                <>
                                  <option value="A">(A) I'm stuck in my head, looping on thoughts.</option>
                                  <option value="B">(B) I can notice the room around me.</option>
                                </>
                              )}
                              {index === 2 && (
                                <>
                                  <option value="A">(A) Exhausting or impossible.</option>
                                  <option value="B">(B) I think I could manage a short chat.</option>
                                </>
                              )}
                              {index === 3 && (
                                <>
                                  <option value="A">(A) Clenched, cold, or fidgety.</option>
                                  <option value="B">(B) Relaxed or warm.</option>
                                </>
                              )}
                              {index === 4 && (
                                <>
                                  <option value="A">(A) Yes, I feel one of those extremes.</option>
                                  <option value="B">(B) I feel "in" my skin.</option>
                                </>
                              )}
                              {index === 5 && (
                                <>
                                  <option value="A">(A) It's starting to hurt or feel irritating.</option>
                                  <option value="B">(B) It's fine for now.</option>
                                </>
                              )}
                              {index === 6 && (
                                <>
                                  <option value="A">(A) Yes, I feel very isolated.</option>
                                  <option value="B">(B) No, I feel okay.</option>
                                </>
                              )}
                              {index === 7 && (
                                <>
                                  <option value="A">(A) I've been still for a long time.</option>
                                  <option value="B">(B) I moved recently.</option>
                                </>
                              )}
                              {index === 8 && (
                                <>
                                  <option value="A">(A) I have no appetite or I've forgotten to drink.</option>
                                  <option value="B">(B) I feel a bit thirsty or hungry.</option>
                                </>
                              )}
                              {index === 9 && (
                                <>
                                  <option value="A">(A) Yes, I feel like I have to figure this out now.</option>
                                  <option value="B">(B) No, I know I can take a break.</option>
                                </>
                              )}
                            </select>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-center mb-10">
                        <button
                          onClick={submitQuiz}
                          disabled={isSubmitting}
                          className="px-8 py-4 bg-eucalyptus-600 text-white rounded-xl hover:bg-eucalyptus-700 transition-colors font-medium text-lg disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:ring-offset-2"
                        >
                          {isSubmitting ? 'Processing...' : 'See Your Integration Direction'}
                        </button>
                      </div>

                      {quizResult && (
                        <div className="mt-10 space-y-8">
                          <h3 className="text-2xl font-serif font-medium text-forest-900 text-center mb-6">
                            Your Integration Direction
                          </h3>

                          {quizResult === 'gentle_shutdown' && (
                            <div className="bg-amber-50 border-l-4 border-amber-400 rounded-xl p-8">
                              <h4 className="text-xl font-semibold text-forest-900 mb-4">
                                Mostly A's: The "Gentle Shutdown" & Nature Connection
                              </h4>
                              <p className="text-lg text-mist-700 leading-relaxed mb-4">
                                Your system is asking for a "software update," and it can't do that while the screen is on.
                              </p>
                              <p className="text-lg text-mist-700 leading-relaxed">
                                <span className="font-semibold text-forest-900">Your Task:</span> Switch off the computer. Go outside for 5 minutes. Find a birdbath to fill, or pick up three pieces of litter on your street. This small act of service will ground you back into the physical world. Let the "human" you take over from the "thinking" you.
                              </p>
                            </div>
                          )}

                          {quizResult === 'creative_connection' && (
                            <div className="bg-eucalyptus-50 border-l-4 border-eucalyptus-400 rounded-xl p-8">
                              <h4 className="text-xl font-semibold text-forest-900 mb-4">
                                Mostly B's: The "Creative Connection" Strategy
                              </h4>
                              <p className="text-lg text-mist-700 leading-relaxed mb-4">
                                You are stable enough to engage with the "Mind Atlas" tools.
                              </p>
                              <p className="text-lg text-mist-700 leading-relaxed">
                                <span className="font-semibold text-forest-900">Your Task:</span> Visit the Mind Atlas Website. Look for the "Music Therapy" or "Community Connection" resources. Consider calling that one person you trust just to say "hello." You are ready to weave this experience into your story.
                              </p>
                            </div>
                          )}

                          {!user && (
                            <div className="bg-sand-50 rounded-xl p-6 text-center">
                              <p className="text-mist-700">
                                Sign in to save your quiz results and track your integration journey over 7 days.
                              </p>
                            </div>
                          )}

                          {user && (
                            <div className="bg-eucalyptus-50 rounded-xl p-6 text-center">
                              <p className="text-mist-700">
                                Your results have been saved and will be available in My Hub for the next 7 days.
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
