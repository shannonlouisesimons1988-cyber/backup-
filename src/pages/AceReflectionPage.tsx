import { InteractivePrompt } from '../components/InteractivePrompt';
import { BackButton } from '../components/BackButton';

interface AceReflectionPageProps {
  onNavigate: (page: string) => void;
}

export function AceReflectionPage({ onNavigate }: AceReflectionPageProps) {
  return (
    <div className="bg-gradient-to-b from-stone-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            ACE Model Integration Journal
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            A gentle space to explore Accept, Connect, Embody
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <p className="text-gray-700 leading-relaxed mb-4">
              Psychedelic experiences can open doors to insight, clarity, and emotional depth — but the real transformation happens afterwards, in the slow, grounded work of integration. The ACE Model (Accept, Connect, Embody) offers a simple, compassionate framework to help you make sense of what arose during your journey and translate it into meaningful change.
            </p>
            <p className="text-gray-700 leading-relaxed">
              These prompts are designed to support reflection without overwhelm. Move through them at your own pace. There is no "right" way to answer — only your way. Let your body guide you, let your breath soften you, and let your truth emerge gently.
            </p>
          </div>

          <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-lg shadow-sm border border-emerald-200 p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              ACE Model: 20 Integration Prompts
            </h2>
            <p className="text-gray-600 italic mb-8">
              A trauma-informed reflection sequence for psychedelic integration
            </p>

            <div className="space-y-10">
              <div>
                <h3 className="text-2xl font-bold text-emerald-700 mb-6 flex items-center">
                  <span className="bg-emerald-600 text-white w-10 h-10 rounded-full flex items-center justify-center mr-3 text-lg">A</span>
                  ACCEPT
                </h3>
                <div className="space-y-4 ml-13">
                  <InteractivePrompt
                    framework="ACE"
                    promptText="What was the most challenging moment of the session, and how might you allow it to be part of your growth rather than something to push away?"
                    promptNumber={1}
                    borderColor="border-emerald-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText='What did "Acceptance" feel like when the medicine was at its strongest?'
                    promptNumber={2}
                    borderColor="border-emerald-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText="What thoughts or emotions are hardest to accept right now, and what would it mean to soften toward them?"
                    promptNumber={3}
                    borderColor="border-emerald-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText="What resistance did you notice during the journey, and can you accept that resistance as part of your human experience?"
                    promptNumber={4}
                    borderColor="border-emerald-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText="How can you gently accept the return to ordinary, everyday reality without losing what you learned?"
                    promptNumber={5}
                    borderColor="border-emerald-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText="How can you accept your current limitations while still honouring your desire to grow?"
                    promptNumber={6}
                    borderColor="border-emerald-400"
                    bgColor="bg-white"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-blue-700 mb-6 flex items-center">
                  <span className="bg-blue-600 text-white w-10 h-10 rounded-full flex items-center justify-center mr-3 text-lg">C</span>
                  CONNECT
                </h3>
                <div className="space-y-4 ml-13">
                  <InteractivePrompt
                    framework="ACE"
                    promptText="In what ways do you feel more connected to the world or people around you after this experience?"
                    promptNumber={7}
                    borderColor="border-blue-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText="Where did you feel disconnected before the journey, and what has shifted since then?"
                    promptNumber={8}
                    borderColor="border-blue-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText="Describe a moment of deep connection to nature during your experience."
                    promptNumber={9}
                    borderColor="border-blue-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText="Who is one person you feel called to connect with more deeply based on your insights?"
                    promptNumber={10}
                    borderColor="border-blue-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText='What does "Connection to Self" mean to you right now?'
                    promptNumber={11}
                    borderColor="border-blue-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText="What connection — to a higher power, the universe, or something larger than yourself — emerged during the journey?"
                    promptNumber={12}
                    borderColor="border-blue-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText="How can you reconnect with a sense of purpose this week?"
                    promptNumber={13}
                    borderColor="border-blue-400"
                    bgColor="bg-white"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-amber-700 mb-6 flex items-center">
                  <span className="bg-amber-600 text-white w-10 h-10 rounded-full flex items-center justify-center mr-3 text-lg">E</span>
                  EMBODY
                </h3>
                <div className="space-y-4 ml-13">
                  <InteractivePrompt
                    framework="ACE"
                    promptText="How can you embody the peace, clarity, or insight you felt through a physical practice or habit?"
                    promptNumber={14}
                    borderColor="border-amber-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText="What physical activity makes you feel most grounded and embodied?"
                    promptNumber={15}
                    borderColor="border-amber-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText='How can you bring the "big insights" into your daily routines — sleep, food, movement, rest?'
                    promptNumber={16}
                    borderColor="border-amber-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText="What embodiment practice (dance, yoga, breathwork, stretching, walking) could help you process the energy of the journey?"
                    promptNumber={17}
                    borderColor="border-amber-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText="What part of your body feels most disconnected, and how might you bring gentle awareness or movement there?"
                    promptNumber={18}
                    borderColor="border-amber-400"
                    bgColor="bg-white"
                  />
                  <InteractivePrompt
                    framework="ACE"
                    promptText="How can you embody the love or compassion you felt during the journey in your interactions with strangers?"
                    promptNumber={19}
                    borderColor="border-amber-400"
                    bgColor="bg-white"
                  />
                </div>
              </div>

              <div className="bg-gradient-to-r from-slate-100 to-stone-100 rounded-lg p-6 border-2 border-gray-300">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Integration Summary
                </h3>
                <InteractivePrompt
                  framework="ACE"
                  promptText="Summarize your journey in three words — one for Accept, one for Connect, and one for Embody."
                  promptNumber={20}
                  borderColor="border-gray-400"
                  bgColor="bg-white"
                />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg shadow-sm border border-green-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Recommendations for Using These Prompts
            </h2>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 flex items-center justify-center mt-1">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Go slowly.</p>
                  <p className="text-gray-700">One prompt a day is more than enough.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 flex items-center justify-center mt-1">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Let the body lead.</p>
                  <p className="text-gray-700">If a prompt feels too "heady," pause and breathe into your chest, belly, or hands before writing.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 flex items-center justify-center mt-1">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Return later.</p>
                  <p className="text-gray-700">Insights often deepen days or weeks after the journey.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 flex items-center justify-center mt-1">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Use them before sessions too.</p>
                  <p className="text-gray-700">They work beautifully for preparation as well as integration.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 flex items-center justify-center mt-1">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Pair with grounding practices.</p>
                  <p className="text-gray-700">A short walk, gentle stretching, or a few minutes of breathwork can help settle the nervous system before journaling.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
