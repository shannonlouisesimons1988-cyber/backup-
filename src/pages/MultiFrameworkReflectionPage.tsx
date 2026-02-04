import { BackButton } from '../components/BackButton';
import { InteractivePrompt } from '../components/InteractivePrompt';

interface MultiFrameworkReflectionPageProps {
  onNavigate: (page: string) => void;
}

export function MultiFrameworkReflectionPage({ onNavigate }: MultiFrameworkReflectionPageProps) {
  return (
    <div className="bg-gradient-to-b from-stone-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Multi-Framework Integration Journal
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            20 prompts drawing from ACT, IFS, ACE, Somatic, Creative Arts, and Holistic approaches
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <p className="text-gray-700 leading-relaxed mb-4">
              Psychedelic experiences can open doors to insight, clarity, and emotional depth — but the real transformation happens afterwards, in the slow, grounded work of integration. This comprehensive reflection set draws from multiple therapeutic frameworks to offer you a rich, multidimensional approach to integration.
            </p>
            <p className="text-gray-700 leading-relaxed">
              These 20 prompts weave together Acceptance and Commitment Therapy (ACT), Internal Family Systems (IFS), the ACE Model (Accept, Connect, Embody), Somatic practices, Creative Arts expression, and Holistic perspectives. Move through them at your own pace, allowing each framework to illuminate different aspects of your journey.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="space-y-4">
              <InteractivePrompt
                framework="Multi-Framework"
                promptText="What difficult emotion did you face during your experience, and can you describe it without trying to change it?"
                promptNumber={1}
                borderColor="border-teal-400"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText="Which of your core values (e.g., honesty, kindness) did the journey highlight as most important?"
                promptNumber={2}
                borderColor="border-teal-400"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText="What is one small, values-based action you can take today that reflects your experience?"
                promptNumber={3}
                borderColor="border-teal-400"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText='Which "part" of yourself (e.g., the inner critic, the protector) showed up most clearly during the journey?'
                promptNumber={4}
                borderColor="border-violet-400"
                bgColor="bg-violet-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText='What does that part of you need from "Self" right now to feel safe and heard?'
                promptNumber={5}
                borderColor="border-violet-400"
                bgColor="bg-violet-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText='If your "inner child" spoke during the experience, what message did they have for your adult self?'
                promptNumber={6}
                borderColor="border-violet-400"
                bgColor="bg-violet-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText='What was the most challenging moment of the session, and how can you "Accept" it as part of your growth?'
                promptNumber={7}
                borderColor="border-emerald-400"
                bgColor="bg-emerald-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText='In what ways do you feel more "Connected" to the world or people around you after this experience?'
                promptNumber={8}
                borderColor="border-blue-400"
                bgColor="bg-blue-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText='How can you "Embody" the peace or insight you felt through a physical practice or habit?'
                promptNumber={9}
                borderColor="border-amber-400"
                bgColor="bg-amber-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText='Where in your body do you still feel the "residue" of the experience (warmth, tension, tingling)?'
                promptNumber={10}
                borderColor="border-rose-400"
                bgColor="bg-rose-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText="If that physical sensation had a voice, what would it be trying to tell you?"
                promptNumber={11}
                borderColor="border-rose-400"
                bgColor="bg-rose-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText="What movement (stretching, dancing, walking) helps you stay grounded in your body right now?"
                promptNumber={12}
                borderColor="border-rose-400"
                bgColor="bg-rose-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText="If your experience was a color or a shape, how would you describe its energy?"
                promptNumber={13}
                borderColor="border-fuchsia-400"
                bgColor="bg-fuchsia-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText="What song or sound best captures the peak of your journey, and why?"
                promptNumber={14}
                borderColor="border-fuchsia-400"
                bgColor="bg-fuchsia-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText='If you were to write a poem or a single sentence to summarize your "big insight," what would it be?'
                promptNumber={15}
                borderColor="border-fuchsia-400"
                bgColor="bg-fuchsia-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText="How has your relationship with nature or your environment shifted since the session?"
                promptNumber={16}
                borderColor="border-cyan-400"
                bgColor="bg-cyan-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText='Who in your life feels "safe" to share this experience with, and why?'
                promptNumber={17}
                borderColor="border-cyan-400"
                bgColor="bg-cyan-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText='What "existential" or spiritual questions were raised that you want to explore further?'
                promptNumber={18}
                borderColor="border-cyan-400"
                bgColor="bg-cyan-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText="What is one thing you learned about yourself that you didn't know a week ago?"
                promptNumber={19}
                borderColor="border-slate-400"
                bgColor="bg-slate-50"
              />
              <InteractivePrompt
                framework="Multi-Framework"
                promptText="What is the most important thing you want to remember from this journey six months from now?"
                promptNumber={20}
                borderColor="border-slate-400"
                bgColor="bg-slate-50"
              />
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
                  <p className="text-gray-700">One or two prompts a day is more than enough. Let each question breathe.</p>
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
                  <p className="text-gray-700">If a prompt feels too cognitive, pause and breathe into your chest, belly, or hands before responding.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 flex items-center justify-center mt-1">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Choose your framework.</p>
                  <p className="text-gray-700">You don't need to use all 20 prompts. Focus on the frameworks that resonate most with your experience.</p>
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
                  <p className="text-gray-700">Insights often deepen days or weeks after the journey. Revisit prompts to discover new layers.</p>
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
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 flex items-center justify-center mt-1">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Use them before sessions too.</p>
                  <p className="text-gray-700">Many of these prompts work beautifully for preparation as well as integration.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
