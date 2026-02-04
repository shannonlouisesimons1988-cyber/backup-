import { useState } from 'react';
import { Target, ChevronDown } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { GoalInput } from '../components/GoalInput';
import { ToolAccessWrapper } from '../components/ToolAccessWrapper';

interface GoalsPageProps {
  onNavigate: (page: string) => void;
}

export function GoalsPage({ onNavigate }: GoalsPageProps) {
  const [openSection, setOpenSection] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <ToolAccessWrapper toolName="Goals" toolDescription="Set and track your goals with a Weekly Membership or 15-Week Program.">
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
                <Target className="w-12 h-12 text-eucalyptus-600" strokeWidth={1.5} />
              </div>
              <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-light text-forest-900 mb-10 leading-tight tracking-tight">
                Goals
              </h1>
              <div className="h-px w-24 bg-gradient-to-r from-transparent via-eucalyptus-300 to-transparent mx-auto mb-10"></div>
              <p className="text-xl text-mist-700 max-w-3xl mx-auto leading-relaxed">
                Setting goals can feel big. This space keeps it gentle. You choose the pace — day by day, week by week, month by month, or year by year. There's no pressure to "get it right." These prompts simply help you notice what matters to you and what feels possible right now. Everything you save will appear in My Hub, so you can come back to it anytime.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-gradient-to-br from-amber-50/80 to-sand-50/80 backdrop-blur-sm rounded-3xl shadow-sm border border-amber-200/50 overflow-hidden">
                <button
                  onClick={() => toggleSection('safesteps')}
                  className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-amber-50/50 transition-colors"
                >
                  <div>
                    <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 mb-2">
                      Safe Steps Goal Setting Guide
                    </h2>
                    <p className="text-sm text-mist-600 italic">
                      Trauma-informed goal setting with safety and self-compassion
                    </p>
                  </div>
                  <ChevronDown
                    size={28}
                    className={`text-amber-600 transition-transform ${
                      openSection === 'safesteps' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openSection === 'safesteps' && (
                  <div className="px-8 pb-8">
                    <div className="mb-8 bg-amber-100/50 border border-amber-300 rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-forest-900 mb-3">How to use this guide:</h3>
                      <p className="text-mist-700 leading-relaxed">
                        Read each step and answer the simple question (The Quiz). If the answer is "No," adjust your goal until it is a "Yes."
                      </p>
                    </div>

                    <div className="space-y-8">
                      <div>
                        <h3 className="text-2xl font-semibold text-forest-900 mb-6 pb-3 border-b-2 border-amber-200">
                          Phase 1: Safety & Capacity (Before You Plan)
                        </h3>

                        <div className="space-y-6">
                          <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-amber-400">
                            <h4 className="text-xl font-semibold text-forest-900 mb-3">1. The Safety Check (The Body Scan)</h4>
                            <p className="text-mist-700 mb-3">
                              Trauma-informed goal setting begins with safety. If your body feels unsafe, your brain cannot plan effectively.
                            </p>
                            <div className="bg-amber-50/50 rounded-lg p-4 mb-4">
                              <p className="text-forest-900 font-medium mb-2">Quiz Question: Does thinking about this goal make my chest tight or my stomach hurt?</p>
                              <p className="text-mist-700 text-sm">
                                <span className="font-semibold">Goal:</span> If yes, the goal is too big or threatening. Shrink it until your body feels neutral or curious, not scared.
                              </p>
                            </div>
                            <GoalInput
                              timeframe="yearly"
                              promptText="Your response to the Safety Check:"
                              borderColor="border-amber-400"
                              bgColor="bg-amber-50/30"
                            />
                          </div>

                          <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-amber-400">
                            <h4 className="text-xl font-semibold text-forest-900 mb-3">2. The "Capacity First" Rule (Evidence-Based)</h4>
                            <p className="text-mist-700 mb-3">
                              Your brain has a limited "cognitive load." You cannot pour from an empty cup.
                            </p>
                            <div className="bg-amber-50/50 rounded-lg p-4 mb-4">
                              <p className="text-forest-900 font-medium mb-2">Quiz Question: Have I checked my energy level for this specific time (today/this week) before picking a task?</p>
                              <p className="text-mist-700 text-sm">
                                <span className="font-semibold">Action:</span> If you are at 40% energy, set a 40% goal. Do not set a 100% goal for a 40% day.
                              </p>
                            </div>
                            <GoalInput
                              timeframe="weekly"
                              promptText="Your response to the Capacity Check:"
                              borderColor="border-amber-400"
                              bgColor="bg-amber-50/30"
                            />
                          </div>

                          <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-amber-400">
                            <h4 className="text-xl font-semibold text-forest-900 mb-3">3. The "Anti-Goal" Boundary</h4>
                            <p className="text-mist-700 mb-3">
                              Trauma often involves a loss of control. Reclaim control by deciding what you will not do.
                            </p>
                            <div className="bg-amber-50/50 rounded-lg p-4 mb-4">
                              <p className="text-forest-900 font-medium">Quiz Question: Have I explicitly written down one thing I am allowed to ignore or say "no" to during this period?</p>
                            </div>
                            <GoalInput
                              timeframe="yearly"
                              promptText="What am I allowed to say 'no' to?"
                              borderColor="border-amber-400"
                              bgColor="bg-amber-50/30"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-2xl font-semibold text-forest-900 mb-6 pb-3 border-b-2 border-teal-200">
                          Phase 2: The Vision (The "Year" & "Week" Scope)
                        </h3>

                        <div className="space-y-6">
                          <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-teal-400">
                            <h4 className="text-xl font-semibold text-forest-900 mb-3">4. The "Feeling" Goal (The Year)</h4>
                            <p className="text-mist-700 mb-3">
                              Instead of a rigid metric (e.g., "Lose 10kg"), focus on the feeling (e.g., "Feel strong"). This prevents shame if you miss a number.
                            </p>
                            <div className="bg-teal-50/50 rounded-lg p-4 mb-4">
                              <p className="text-forest-900 font-medium mb-2">Quiz Question: If I achieve this year's goal, how will I feel inside my body? (e.g., Calm, Safe, Energized)</p>
                              <p className="text-mist-700 text-sm">
                                <span className="font-semibold">Action:</span> Write the feeling down as your primary goal.
                              </p>
                            </div>
                            <GoalInput
                              timeframe="yearly"
                              promptText="The feeling I want to have this year:"
                              borderColor="border-teal-400"
                              bgColor="bg-teal-50/30"
                            />
                          </div>

                          <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-teal-400">
                            <h4 className="text-xl font-semibold text-forest-900 mb-3">5. The "Good Enough" Baseline (The Week)</h4>
                            <p className="text-mist-700 mb-3">
                              Perfectionism is a common trauma response. Counteract it by setting a "floor," not a "ceiling."
                            </p>
                            <div className="bg-teal-50/50 rounded-lg p-4 mb-4">
                              <p className="text-forest-900 font-medium mb-2">Quiz Question: What does a "C-grade" or "Good Enough" version of this week look like?</p>
                              <p className="text-mist-700 text-sm">
                                <span className="font-semibold">Action:</span> Aim for the "Good Enough" version. Anything extra is a bonus.
                              </p>
                            </div>
                            <GoalInput
                              timeframe="weekly"
                              promptText="My 'Good Enough' baseline for this week:"
                              borderColor="border-teal-400"
                              bgColor="bg-teal-50/30"
                            />
                          </div>

                          <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-teal-400">
                            <h4 className="text-xl font-semibold text-forest-900 mb-3">6. The "Who Is This For?" Check</h4>
                            <p className="text-mist-700 mb-3">
                              Trauma can make us fawn or people-please.
                            </p>
                            <div className="bg-teal-50/50 rounded-lg p-4 mb-4">
                              <p className="text-forest-900 font-medium mb-2">Quiz Question: Am I setting this goal for me, or to make someone else happy/stop them from being angry?</p>
                              <p className="text-mist-700 text-sm">
                                <span className="font-semibold">Action:</span> If it is for someone else, can you reclaim a piece of it for yourself?
                              </p>
                            </div>
                            <GoalInput
                              timeframe="yearly"
                              promptText="Who is this goal for? How can I make it mine?"
                              borderColor="border-teal-400"
                              bgColor="bg-teal-50/30"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-2xl font-semibold text-forest-900 mb-6 pb-3 border-b-2 border-eucalyptus-200">
                          Phase 3: Action & Review (The "Day" Scope)
                        </h3>

                        <div className="space-y-6">
                          <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-eucalyptus-400">
                            <h4 className="text-xl font-semibold text-forest-900 mb-3">7. The Magic of Micro-Stepping</h4>
                            <p className="text-mist-700 mb-3">
                              A big task can trigger a "freeze" response. Break it down until it feels laughably easy.
                            </p>
                            <div className="bg-eucalyptus-50/50 rounded-lg p-4 mb-4">
                              <p className="text-forest-900 font-medium mb-2">Quiz Question: Is my daily step so small that I can do it in 5 minutes even on a bad day?</p>
                              <p className="text-mist-700 text-sm italic">
                                Example: Instead of "Write essay," use "Open laptop."
                              </p>
                            </div>
                            <GoalInput
                              timeframe="daily"
                              promptText="My micro-step for today:"
                              borderColor="border-eucalyptus-400"
                              bgColor="bg-eucalyptus-50/30"
                            />
                          </div>

                          <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-eucalyptus-400">
                            <h4 className="text-xl font-semibold text-forest-900 mb-3">8. The "If/Then" Plan (Evidence-Based)</h4>
                            <p className="text-mist-700 mb-3">
                              Research shows that deciding when and where you will act increases success by 300%. It also reduces anxiety by removing decision fatigue.
                            </p>
                            <div className="bg-eucalyptus-50/50 rounded-lg p-4 mb-4">
                              <p className="text-forest-900 font-medium mb-2">Quiz Question: Have I filled in this sentence: "If [Time/Place] happens, then I will [Tiny Action]"?</p>
                              <p className="text-mist-700 text-sm italic">
                                Example: "If I pour my morning coffee, then I will drink one glass of water."
                              </p>
                            </div>
                            <GoalInput
                              timeframe="daily"
                              promptText="My If/Then plan:"
                              borderColor="border-eucalyptus-400"
                              bgColor="bg-eucalyptus-50/30"
                            />
                          </div>

                          <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-eucalyptus-400">
                            <h4 className="text-xl font-semibold text-forest-900 mb-3">9. The Compassionate Pivot</h4>
                            <p className="text-mist-700 mb-3">
                              Life happens. Rigid goals break; flexible goals survive.
                            </p>
                            <div className="bg-eucalyptus-50/50 rounded-lg p-4 mb-4">
                              <p className="text-forest-900 font-medium mb-2">Quiz Question: If I miss my goal today, do I have a plan to speak nicely to myself instead of punishing myself?</p>
                              <p className="text-mist-700 text-sm">
                                <span className="font-semibold">Action:</span> Decide now that "Trying again tomorrow" is a victory, not a failure.
                              </p>
                            </div>
                            <GoalInput
                              timeframe="daily"
                              promptText="What I'll say to myself if I miss my goal:"
                              borderColor="border-eucalyptus-400"
                              bgColor="bg-eucalyptus-50/30"
                            />
                          </div>

                          <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-eucalyptus-400">
                            <h4 className="text-xl font-semibold text-forest-900 mb-3">10. The Review: "What Went Right?"</h4>
                            <p className="text-mist-700 mb-3">
                              Our brains are wired to see danger and failure (Negativity Bias). You must manually train it to see safety and success.
                            </p>
                            <div className="bg-eucalyptus-50/50 rounded-lg p-4 mb-4">
                              <p className="text-forest-900 font-medium">Quiz Question: Can I name one tiny thing I did well this week/year, even if it was just "resting when I needed to"?</p>
                            </div>
                            <GoalInput
                              timeframe="weekly"
                              promptText="One thing that went right:"
                              borderColor="border-eucalyptus-400"
                              bgColor="bg-eucalyptus-50/30"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-amber-100 to-sand-100 rounded-xl p-6 text-center">
                        <p className="text-forest-900 font-medium text-lg mb-2">You've completed the Safe Steps guide.</p>
                        <p className="text-mist-700">All your responses are saved in My Hub. You can return anytime to review or adjust them as you grow and change.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-gradient-to-br from-eucalyptus-50/80 to-sand-50/80 backdrop-blur-sm rounded-3xl shadow-sm border border-eucalyptus-200/50 overflow-hidden">
                <button
                  onClick={() => toggleSection('record')}
                  className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-eucalyptus-50/50 transition-colors"
                >
                  <div>
                    <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 mb-2">
                      Record Your Goals
                    </h2>
                    <p className="text-sm text-mist-600 italic">
                      Set and track your goals across different timeframes
                    </p>
                  </div>
                  <ChevronDown
                    size={28}
                    className={`text-eucalyptus-600 transition-transform ${
                      openSection === 'record' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openSection === 'record' && (
                  <div className="px-8 pb-8">
                    <div className="mb-6 bg-eucalyptus-50/50 border border-eucalyptus-200 rounded-xl p-6">
                      <p className="text-mist-700 leading-relaxed">
                        Use this space to record your goals for different timeframes. These are saved to My Hub and can be updated anytime.
                      </p>
                    </div>

                    <div className="space-y-8">
                      <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-blue-400">
                        <h3 className="text-xl font-semibold text-forest-900 mb-4">Daily Goal</h3>
                        <p className="text-mist-700 mb-4">What small step can you take today?</p>
                        <GoalInput
                          timeframe="daily"
                          promptText="My daily goal:"
                          borderColor="border-blue-400"
                          bgColor="bg-blue-50/30"
                        />
                      </div>

                      <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-amber-400">
                        <h3 className="text-xl font-semibold text-forest-900 mb-4">Weekly Goal</h3>
                        <p className="text-mist-700 mb-4">What do you want to accomplish this week?</p>
                        <GoalInput
                          timeframe="weekly"
                          promptText="My weekly goal:"
                          borderColor="border-amber-400"
                          bgColor="bg-amber-50/30"
                        />
                      </div>

                      <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-teal-400">
                        <h3 className="text-xl font-semibold text-forest-900 mb-4">Monthly Goal</h3>
                        <p className="text-mist-700 mb-4">What direction do you want to move toward this month?</p>
                        <GoalInput
                          timeframe="monthly"
                          promptText="My monthly goal:"
                          borderColor="border-teal-400"
                          bgColor="bg-teal-50/30"
                        />
                      </div>

                      <div className="bg-white/80 rounded-2xl p-6 border-l-4 border-purple-400">
                        <h3 className="text-xl font-semibold text-forest-900 mb-4">Yearly Direction</h3>
                        <p className="text-mist-700 mb-4">What matters most to you this year?</p>
                        <GoalInput
                          timeframe="yearly"
                          promptText="My yearly direction:"
                          borderColor="border-purple-400"
                          bgColor="bg-purple-50/30"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl shadow-sm border border-sand-200/50 overflow-hidden">
                <button
                  onClick={() => toggleSection('daily')}
                  className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-sand-50/50 transition-colors"
                >
                  <div>
                    <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 mb-2">
                      Daily Goals
                    </h2>
                    <p className="text-sm text-mist-600 italic">
                      Small steps that feel doable today
                    </p>
                  </div>
                  <ChevronDown
                    size={28}
                    className={`text-eucalyptus-600 transition-transform ${
                      openSection === 'daily' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openSection === 'daily' && (
                  <div className="px-8 pb-8">
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-forest-900 mb-3">Examples:</h3>
                      <ul className="space-y-2 text-mist-700">
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Drink water before I check my phone."</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Take a 5-minute pause when I feel overwhelmed."</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Send one message to someone who feels safe."</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Eat something nourishing."</span>
                        </li>
                      </ul>
                    </div>

                    <div className="space-y-4">
                      <GoalInput
                        timeframe="daily"
                        promptText="What feels doable today?"
                        borderColor="border-eucalyptus-400"
                        bgColor="bg-eucalyptus-50/30"
                      />
                      <GoalInput
                        timeframe="daily"
                        promptText="What would help you feel grounded?"
                        borderColor="border-eucalyptus-400"
                        bgColor="bg-eucalyptus-50/30"
                      />
                      <GoalInput
                        timeframe="daily"
                        promptText="Is there one small thing you want to try?"
                        borderColor="border-eucalyptus-400"
                        bgColor="bg-eucalyptus-50/30"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl shadow-sm border border-sand-200/50 overflow-hidden">
                <button
                  onClick={() => toggleSection('weekly')}
                  className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-sand-50/50 transition-colors"
                >
                  <div>
                    <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 mb-2">
                      Weekly Goals
                    </h2>
                    <p className="text-sm text-mist-600 italic">
                      Realistic steps for this week
                    </p>
                  </div>
                  <ChevronDown
                    size={28}
                    className={`text-eucalyptus-600 transition-transform ${
                      openSection === 'weekly' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openSection === 'weekly' && (
                  <div className="px-8 pb-8">
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-forest-900 mb-3">Examples:</h3>
                      <ul className="space-y-2 text-mist-700">
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Have one honest check-in with myself."</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Move my body in a way that feels kind."</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Spend time outside at least once."</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Notice one thing that brings me calm."</span>
                        </li>
                      </ul>
                    </div>

                    <div className="space-y-4">
                      <GoalInput
                        timeframe="weekly"
                        promptText="What would support you this week?"
                        borderColor="border-amber-400"
                        bgColor="bg-amber-50/30"
                      />
                      <GoalInput
                        timeframe="weekly"
                        promptText="What feels realistic, not overwhelming?"
                        borderColor="border-amber-400"
                        bgColor="bg-amber-50/30"
                      />
                      <GoalInput
                        timeframe="weekly"
                        promptText="Is there something you want to practice?"
                        borderColor="border-amber-400"
                        bgColor="bg-amber-50/30"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl shadow-sm border border-sand-200/50 overflow-hidden">
                <button
                  onClick={() => toggleSection('monthly')}
                  className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-sand-50/50 transition-colors"
                >
                  <div>
                    <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 mb-2">
                      Monthly Goals
                    </h2>
                    <p className="text-sm text-mist-600 italic">
                      What you want to grow or let go of
                    </p>
                  </div>
                  <ChevronDown
                    size={28}
                    className={`text-eucalyptus-600 transition-transform ${
                      openSection === 'monthly' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openSection === 'monthly' && (
                  <div className="px-8 pb-8">
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-forest-900 mb-3">Examples:</h3>
                      <ul className="space-y-2 text-mist-700">
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Build one small routine that helps me feel steady."</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Reduce something that drains me."</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Reach out for support when I need it."</span>
                        </li>
                      </ul>
                    </div>

                    <div className="space-y-4">
                      <GoalInput
                        timeframe="monthly"
                        promptText="What do you want to grow this month?"
                        borderColor="border-teal-400"
                        bgColor="bg-teal-50/30"
                      />
                      <GoalInput
                        timeframe="monthly"
                        promptText="What do you want to let go of?"
                        borderColor="border-teal-400"
                        bgColor="bg-teal-50/30"
                      />
                      <GoalInput
                        timeframe="monthly"
                        promptText="What would help you feel supported?"
                        borderColor="border-teal-400"
                        bgColor="bg-teal-50/30"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl shadow-sm border border-sand-200/50 overflow-hidden">
                <button
                  onClick={() => toggleSection('yearly')}
                  className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-sand-50/50 transition-colors"
                >
                  <div>
                    <h2 className="font-serif text-2xl md:text-3xl font-medium text-forest-900 mb-2">
                      Yearly Goals
                    </h2>
                    <p className="text-sm text-mist-600 italic">
                      The direction you want to move toward
                    </p>
                  </div>
                  <ChevronDown
                    size={28}
                    className={`text-eucalyptus-600 transition-transform ${
                      openSection === 'yearly' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openSection === 'yearly' && (
                  <div className="px-8 pb-8">
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-forest-900 mb-3">Examples:</h3>
                      <ul className="space-y-2 text-mist-700">
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Feel more connected to myself."</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Strengthen relationships that feel safe."</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Create more space for rest."</span>
                        </li>
                        <li className="flex items-start">
                          <span className="text-eucalyptus-600 mr-2">•</span>
                          <span>"Build confidence in my choices."</span>
                        </li>
                      </ul>
                    </div>

                    <div className="space-y-4">
                      <GoalInput
                        timeframe="yearly"
                        promptText="What matters to you this year?"
                        borderColor="border-purple-400"
                        bgColor="bg-purple-50/30"
                      />
                      <GoalInput
                        timeframe="yearly"
                        promptText="What direction do you want to move toward?"
                        borderColor="border-purple-400"
                        bgColor="bg-purple-50/30"
                      />
                      <GoalInput
                        timeframe="yearly"
                        promptText="What would help you feel proud of yourself?"
                        borderColor="border-purple-400"
                        bgColor="bg-purple-50/30"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolAccessWrapper>
  );
}
