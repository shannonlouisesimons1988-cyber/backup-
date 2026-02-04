import { useState } from 'react';
import { Sparkles, ChevronDown } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { InteractivePrompt } from '../components/InteractivePrompt';

interface InteractivePromptsPageProps {
  onNavigate: (page: string) => void;
}

export function InteractivePromptsPage({ onNavigate }: InteractivePromptsPageProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const intentionPrompts = [
    {
      text: "What's one thing I want to be extra kind to myself about today?",
      example: "I want to be kind to myself about not getting everything done on my list today."
    },
    {
      text: "Is there a part of me (a feeling or a thought) that's been 'loud' lately and needs some airtime?",
      example: "The anxious part of me that worries about being judged has been really loud this week."
    },
    {
      text: "What do I need right now to feel 'okay' and steady?",
      example: "I need to feel safe in my body and know that I can take breaks whenever I need to."
    },
    {
      text: "What am I okay with looking at today, without pushing too hard?",
      example: "I'm okay with noticing where I feel tense in my body, but not diving into why yet."
    },
    {
      text: "How can I be a good friend to myself during this?",
      example: "I can remind myself that it's okay to feel uncomfortable and that I don't have to fix everything right now."
    },
    {
      text: "What's my 'anchor' or my boundary for today?",
      example: "My anchor is remembering I can always come back to my breath if things feel too intense."
    },
    {
      text: "What am I curious about regarding my own habits or reactions?",
      example: "I'm curious about why I shut down when someone asks me how I'm really doing."
    },
    {
      text: "If I 'took it slow' today, what would that actually look like?",
      example: "It would mean checking in with myself between tasks and not rushing through my day."
    },
    {
      text: "What goal feels 'doable' rather than 'too much' for my stress levels?",
      example: "Just noticing my feelings without trying to change them feels doable today."
    },
    {
      text: "What can I tell myself if things start to feel a bit 'big' or weird?",
      example: "I can tell myself: 'This feeling will pass. I'm safe right now. I can slow down.'"
    }
  ];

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
              <Sparkles className="w-12 h-12 text-eucalyptus-600" strokeWidth={1.5} />
            </div>
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-light text-forest-900 mb-10 leading-tight tracking-tight">
              Interactive Prompts
            </h1>
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto"></div>
          </div>

          <div className="space-y-16">
            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
              <p className="text-lg md:text-xl text-mist-700 leading-relaxed">
                These interactive prompts are designed to support your journey through preparation, integration, and self-reflection. Each prompt can be answered and saved to your personal hub, creating a meaningful record of your insights over time.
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
                    Trauma-Informed Intention Setting Prompts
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
                    <div className="bg-gradient-to-br from-eucalyptus-50 to-sand-50 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-eucalyptus-100">
                      <p className="text-lg md:text-xl text-mist-700 leading-relaxed mb-8 text-center font-light">
                        A soft, supportive guide for clients who need safety, pacing and emotional containment.
                      </p>

                      <div className="mb-10">
                        <h3 className="text-xl font-medium text-forest-900 mb-4">Before You Begin</h3>
                        <p className="text-mist-700 leading-relaxed mb-2">
                          Take a moment to settle. Notice your breath.
                        </p>
                        <p className="text-mist-700 leading-relaxed">
                          There is no pressure to choose the "right" intention — only what feels true for you today.
                        </p>
                      </div>

                      <div className="mb-10">
                        <h3 className="text-xl font-medium text-forest-900 mb-6">Reflection Prompts</h3>
                        <div className="space-y-6">
                          {intentionPrompts.map((prompt, index) => (
                            <InteractivePrompt
                              key={index}
                              framework="Intention-Setting"
                              promptText={prompt.text}
                              promptNumber={index + 1}
                              borderColor="border-eucalyptus-400"
                              bgColor="bg-white/70"
                              example={prompt.example}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="bg-white/60 rounded-2xl p-6 border border-eucalyptus-200/50">
                        <h3 className="text-xl font-medium text-forest-900 mb-4">Simple Intention Examples</h3>
                        <ul className="space-y-3 text-mist-700 italic">
                          <li className="flex items-start"><span className="text-eucalyptus-500 mr-3 flex-shrink-0">●</span><span>"I'm just going to notice what I feel without judging it."</span></li>
                          <li className="flex items-start"><span className="text-eucalyptus-500 mr-3 flex-shrink-0">●</span><span>"I'll stop and breathe if my heart starts racing."</span></li>
                          <li className="flex items-start"><span className="text-eucalyptus-500 mr-3 flex-shrink-0">●</span><span>"I want to be a little bit more patient with my progress."</span></li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md">
                <button
                  onClick={() => toggleAccordion(1)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:ring-inset rounded-2xl"
                  aria-expanded={openIndex === 1}
                >
                  <span className="text-lg font-semibold text-slate-800 pr-4">
                    More Post-Journey Emotional Integration Prompts
                  </span>
                  <ChevronDown
                    className={`flex-shrink-0 text-eucalyptus-600 transition-transform duration-200 ${
                      openIndex === 1 ? 'rotate-180' : ''
                    }`}
                    size={24}
                  />
                </button>

                <div
                  className={`transition-all duration-300 ease-in-out ${
                    openIndex === 1 ? 'max-h-[60vh] opacity-100' : 'max-h-0 opacity-0'
                  }`}
                  style={{ overflowY: openIndex === 1 ? 'auto' : 'hidden', WebkitOverflowScrolling: 'touch' }}
                >
                  <div className="px-6 pb-5 pt-2">
                    <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-sand-200/50">
                      <p className="text-lg text-mist-700 leading-relaxed mb-10 text-center">
                        Additional prompts to deepen your emotional integration work.
                      </p>

                      <div className="space-y-4">
                        <InteractivePrompt
                          framework="Multi-Framework"
                          promptText="What am I avoiding or resisting in my daily life, and how might this relate to insights from my journey?"
                          promptNumber={31}
                          borderColor="border-slate-400"
                          bgColor="bg-slate-50"
                        />
                        <InteractivePrompt
                          framework="Multi-Framework"
                          promptText="Which patterns or habits feel ready to shift, and what small step can I take toward that change?"
                          promptNumber={32}
                          borderColor="border-slate-400"
                          bgColor="bg-slate-50"
                        />
                        <InteractivePrompt
                          framework="Multi-Framework"
                          promptText="How has my relationship with myself changed since the experience?"
                          promptNumber={33}
                          borderColor="border-slate-400"
                          bgColor="bg-slate-50"
                        />
                        <InteractivePrompt
                          framework="Multi-Framework"
                          promptText="What fears or limiting beliefs surfaced, and how can I approach them with compassion?"
                          promptNumber={34}
                          borderColor="border-slate-400"
                          bgColor="bg-slate-50"
                        />
                        <InteractivePrompt
                          framework="Multi-Framework"
                          promptText="What does 'healing' mean to me now, and how has that understanding evolved?"
                          promptNumber={35}
                          borderColor="border-slate-400"
                          bgColor="bg-slate-50"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md">
                <button
                  onClick={() => toggleAccordion(2)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:ring-inset rounded-2xl"
                  aria-expanded={openIndex === 2}
                >
                  <span className="text-lg font-semibold text-slate-800 pr-4">
                    Safe Steps Goal Setting Guide
                  </span>
                  <ChevronDown
                    className={`flex-shrink-0 text-eucalyptus-600 transition-transform duration-200 ${
                      openIndex === 2 ? 'rotate-180' : ''
                    }`}
                    size={24}
                  />
                </button>

                <div
                  className={`transition-all duration-300 ease-in-out ${
                    openIndex === 2 ? 'max-h-[60vh] opacity-100' : 'max-h-0 opacity-0'
                  }`}
                  style={{ overflowY: openIndex === 2 ? 'auto' : 'hidden', WebkitOverflowScrolling: 'touch' }}
                >
                  <div className="px-6 pb-5 pt-2">
                    <div className="bg-gradient-to-br from-amber-50 to-sand-50 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-amber-100">
                      <h2 className="text-2xl font-semibold text-forest-900 mb-4">The "Safe Steps" Goal Setting Guide</h2>
                      <p className="text-lg text-mist-700 leading-relaxed mb-8">
                        How to use: Read each step and answer the simple question (The Quiz). If the answer is "No," adjust your goal until it is a "Yes."
                      </p>

                      <div className="space-y-8">
                        <div>
                          <h3 className="text-xl font-semibold text-forest-900 mb-6">Phase 1: Safety & Capacity (Before You Plan)</h3>

                          <div className="space-y-6">
                            <div className="bg-white/70 rounded-xl p-6 border border-amber-200/50">
                              <h4 className="text-lg font-semibold text-forest-900 mb-2">1. The Safety Check (The Body Scan)</h4>
                              <p className="text-mist-700 mb-3">
                                Trauma-informed goal setting begins with safety. If your body feels unsafe, your brain cannot plan effectively.
                              </p>
                              <p className="text-mist-800 font-medium mb-2">Quiz Question: Does thinking about this goal make my chest tight or my stomach hurt?</p>
                              <p className="text-mist-700">
                                <span className="font-semibold">Goal:</span> If yes, the goal is too big or threatening. Shrink it until your body feels neutral or curious, not scared.
                              </p>
                            </div>

                            <div className="bg-white/70 rounded-xl p-6 border border-amber-200/50">
                              <h4 className="text-lg font-semibold text-forest-900 mb-2">2. The "Capacity First" Rule (Evidence-Based)</h4>
                              <p className="text-mist-700 mb-3">
                                Your brain has a limited "cognitive load." You cannot pour from an empty cup.
                              </p>
                              <p className="text-mist-800 font-medium mb-2">Quiz Question: Have I checked my energy level for this specific time (today/this week) before picking a task?</p>
                              <p className="text-mist-700">
                                <span className="font-semibold">Action:</span> If you are at 40% energy, set a 40% goal. Do not set a 100% goal for a 40% day.
                              </p>
                            </div>

                            <div className="bg-white/70 rounded-xl p-6 border border-amber-200/50">
                              <h4 className="text-lg font-semibold text-forest-900 mb-2">3. The "Anti-Goal" Boundary</h4>
                              <p className="text-mist-700 mb-3">
                                Trauma often involves a loss of control. Reclaim control by deciding what you will not do.
                              </p>
                              <p className="text-mist-800 font-medium mb-2">Quiz Question: Have I explicitly written down one thing I am allowed to ignore or say "no" to during this period?</p>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-xl font-semibold text-forest-900 mb-6">Phase 2: The Vision (The "Year" & "Week" Scope)</h3>

                          <div className="space-y-6">
                            <div className="bg-white/70 rounded-xl p-6 border border-amber-200/50">
                              <h4 className="text-lg font-semibold text-forest-900 mb-2">4. The "Feeling" Goal (The Year)</h4>
                              <p className="text-mist-800 font-medium mb-2">Quiz Question: If I achieve this year's goal, how will I feel inside my body?</p>
                              <p className="text-mist-700">
                                <span className="font-semibold">Action:</span> Write the feeling down as your primary goal.
                              </p>
                            </div>

                            <div className="bg-white/70 rounded-xl p-6 border border-amber-200/50">
                              <h4 className="text-lg font-semibold text-forest-900 mb-2">5. The "Good Enough" Baseline (The Week)</h4>
                              <p className="text-mist-800 font-medium mb-2">Quiz Question: What does a "C-grade" or "Good Enough" version of this week look like?</p>
                              <p className="text-mist-700">
                                <span className="font-semibold">Action:</span> Aim for the "Good Enough" version.
                              </p>
                            </div>

                            <div className="bg-white/70 rounded-xl p-6 border border-amber-200/50">
                              <h4 className="text-lg font-semibold text-forest-900 mb-2">6. The "Who Is This For?" Check</h4>
                              <p className="text-mist-800 font-medium mb-2">Quiz Question: Am I setting this goal for me, or to make someone else happy?</p>
                              <p className="text-mist-700">
                                <span className="font-semibold">Action:</span> If it is for someone else, reclaim a piece of it for yourself.
                              </p>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-xl font-semibold text-forest-900 mb-6">Phase 3: Action & Review (The "Day" Scope)</h3>

                          <div className="space-y-6">
                            <div className="bg-white/70 rounded-xl p-6 border border-amber-200/50">
                              <h4 className="text-lg font-semibold text-forest-900 mb-2">7. The Magic of Micro-Stepping</h4>
                              <p className="text-mist-800 font-medium mb-2">Quiz Question: Is my daily step so small that I can do it in 5 minutes even on a bad day?</p>
                              <p className="text-mist-700">
                                <span className="font-semibold">Example:</span> Instead of "Write essay," use "Open laptop."
                              </p>
                            </div>

                            <div className="bg-white/70 rounded-xl p-6 border border-amber-200/50">
                              <h4 className="text-lg font-semibold text-forest-900 mb-2">8. The "If/Then" Plan (Evidence-Based)</h4>
                              <p className="text-mist-800 font-medium mb-2">Quiz Question: Have I filled in this sentence: "If [Time/Place] happens, then I will [Tiny Action]"?</p>
                            </div>

                            <div className="bg-white/70 rounded-xl p-6 border border-amber-200/50">
                              <h4 className="text-lg font-semibold text-forest-900 mb-2">9. The Compassionate Pivot</h4>
                              <p className="text-mist-800 font-medium mb-2">Quiz Question: If I miss my goal today, do I have a plan to speak kindly to myself?</p>
                            </div>

                            <div className="bg-white/70 rounded-xl p-6 border border-amber-200/50">
                              <h4 className="text-lg font-semibold text-forest-900 mb-2">10. The Review: "What Went Right?"</h4>
                              <p className="text-mist-800 font-medium mb-2">Quiz Question: Can I name one tiny thing I did well this week/year?</p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-10 pt-8 border-t border-amber-200">
                          <h3 className="text-xl font-semibold text-forest-900 mb-4">Free-Flow Reflection</h3>
                          <p className="text-mist-700 mb-4">
                            Use this space to reflect on the Safe Steps process, work through your goals, or capture any insights that emerged while reading through the guide.
                          </p>
                          <InteractivePrompt
                            framework="Intention-Setting"
                            promptText="Safe Steps Goal Setting - Free-Flow Reflection (500 words)"
                            borderColor="border-amber-400"
                            bgColor="bg-white/70"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md">
                <button
                  onClick={() => toggleAccordion(3)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 focus:ring-inset rounded-2xl"
                  aria-expanded={openIndex === 3}
                >
                  <span className="text-lg font-semibold text-slate-800 pr-4">
                    Trauma-Informed Emotional Processing Journal
                  </span>
                  <ChevronDown
                    className={`flex-shrink-0 text-eucalyptus-600 transition-transform duration-200 ${
                      openIndex === 3 ? 'rotate-180' : ''
                    }`}
                    size={24}
                  />
                </button>

                <div
                  className={`transition-all duration-300 ease-in-out ${
                    openIndex === 3 ? 'max-h-[60vh] opacity-100' : 'max-h-0 opacity-0'
                  }`}
                  style={{ overflowY: openIndex === 3 ? 'auto' : 'hidden', WebkitOverflowScrolling: 'touch' }}
                >
                  <div className="px-6 pb-5 pt-2">
                    <div className="bg-gradient-to-br from-blue-50 to-sand-50 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-blue-100">
                      <h2 className="text-2xl font-semibold text-forest-900 mb-4">Post Journey Emotional Integration Prompts</h2>
                      <p className="text-lg text-mist-700 leading-relaxed mb-8">
                        This set focuses on emotional safety, grounding, and compassionate self reflection. It's ideal for clients who experienced strong feelings or who are working through trauma related themes.
                      </p>

                      <div className="space-y-8">
                        <div>
                          <h3 className="text-xl font-semibold text-forest-900 mb-4">Safety & Grounding</h3>
                          <ul className="space-y-2 text-mist-700">
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>What helps me feel safe and grounded right now?</span></li>
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>Which sensations or emotions feel manageable, and which feel overwhelming?</span></li>
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>What boundaries or supports do I need today?</span></li>
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-xl font-semibold text-forest-900 mb-4">Emotional Awareness</h3>
                          <ul className="space-y-2 text-mist-700">
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>What emotions surfaced during the experience?</span></li>
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>Which emotions surprised me, and which felt familiar?</span></li>
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>Did any emotions feel unfinished or still present in my body?</span></li>
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-xl font-semibold text-forest-900 mb-4">Self Compassion</h3>
                          <ul className="space-y-2 text-mist-700">
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>How can I speak to myself with kindness about what I experienced?</span></li>
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>What parts of me might need reassurance or care?</span></li>
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>What would I say to a friend who had the same experience?</span></li>
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-xl font-semibold text-forest-900 mb-4">Meaning Making</h3>
                          <ul className="space-y-2 text-mist-700">
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>What might these emotions be pointing toward in my life?</span></li>
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>How do these feelings relate to my values or needs?</span></li>
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>What feels important to honour or revisit later?</span></li>
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-xl font-semibold text-forest-900 mb-4">Next Steps</h3>
                          <ul className="space-y-2 text-mist-700">
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>What gentle action can I take to support my emotional wellbeing?</span></li>
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>Who in my community can I reach out to for connection or grounding?</span></li>
                            <li className="flex items-start"><span className="text-blue-500 mr-3 flex-shrink-0">•</span><span>What do I want to explore further in future integration work?</span></li>
                          </ul>
                        </div>

                        <div className="mt-10 pt-8 border-t border-blue-200">
                          <h3 className="text-xl font-semibold text-forest-900 mb-4">Free-Flow Reflection</h3>
                          <p className="text-mist-700 mb-4">
                            Use this space to reflect on your emotional integration process and capture any insights that emerged while working through these prompts.
                          </p>
                          <InteractivePrompt
                            framework="Multi-Framework"
                            promptText="Emotional Processing Journal - Free-Flow Reflection (500 words)"
                            borderColor="border-blue-400"
                            bgColor="bg-white/70"
                          />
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
                    Community, Connection & Purpose Integration Journal
                  </span>
                  <ChevronDown
                    className={`flex-shrink-0 text-eucalyptus-600 transition-transform duration-200 ${
                      openIndex === 4 ? 'rotate-180' : ''
                    }`}
                    size={24}
                  />
                </button>

                <div
                  className={`transition-all duration-300 ease-in-out ${
                    openIndex === 4 ? 'max-h-[60vh] opacity-100' : 'max-h-0 opacity-0'
                  }`}
                  style={{ overflowY: openIndex === 4 ? 'auto' : 'hidden', WebkitOverflowScrolling: 'touch' }}
                >
                  <div className="px-6 pb-5 pt-2">
                    <div className="bg-gradient-to-br from-teal-50 to-sand-50 backdrop-blur-sm rounded-3xl p-10 md:p-14 shadow-sm border border-teal-100">
                      <h2 className="text-2xl font-semibold text-forest-900 mb-4">Post Journey Questions for Relational and Spiritual Integration</h2>
                      <p className="text-lg text-mist-700 leading-relaxed mb-8">
                        This document supports individuals exploring how their experience relates to relationships, belonging, spirituality, and their place in the world.
                      </p>

                      <div className="space-y-8">
                        <div>
                          <h3 className="text-xl font-semibold text-forest-900 mb-4">Community & Relationships</h3>
                          <ul className="space-y-2 text-mist-700">
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>Did my experience highlight anything about how I relate to others?</span></li>
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>What relationships feel nourishing, and which feel challenging?</span></li>
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>What boundaries or connections feel important to strengthen?</span></li>
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>How do I want to show up in my community moving forward?</span></li>
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-xl font-semibold text-forest-900 mb-4">Spiritual Reflection</h3>
                          <ul className="space-y-2 text-mist-700">
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>Did I feel connected to something larger than myself?</span></li>
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>What moments felt sacred, peaceful, or expansive?</span></li>
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>How has my sense of meaning or spirituality shifted?</span></li>
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>What practices help me stay connected to this sense of depth?</span></li>
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-xl font-semibold text-forest-900 mb-4">Purpose & Direction</h3>
                          <ul className="space-y-2 text-mist-700">
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>What aspects of my life feel aligned with my values?</span></li>
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>What areas feel out of alignment or ready for change?</span></li>
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>What long term themes or questions emerged during the experience?</span></li>
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>What feels like the next step on my path?</span></li>
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-xl font-semibold text-forest-900 mb-4">Integration Into Life</h3>
                          <ul className="space-y-2 text-mist-700">
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>What is one relational action I can take this week?</span></li>
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>What is one spiritual or grounding practice I want to continue?</span></li>
                            <li className="flex items-start"><span className="text-teal-500 mr-3 flex-shrink-0">•</span><span>What support do I need from peers, community, or 1:1 integration sessions?</span></li>
                          </ul>
                        </div>

                        <div className="mt-10 pt-8 border-t border-teal-200">
                          <h3 className="text-xl font-semibold text-forest-900 mb-4">Free-Flow Reflection</h3>
                          <p className="text-mist-700 mb-4">
                            Use this space to reflect on your relational and spiritual integration process and capture any insights that emerged while working through these prompts.
                          </p>
                          <InteractivePrompt
                            framework="Multi-Framework"
                            promptText="Community, Connection & Purpose Integration - Free-Flow Reflection (500 words)"
                            borderColor="border-teal-400"
                            bgColor="bg-white/70"
                          />
                        </div>
                      </div>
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
