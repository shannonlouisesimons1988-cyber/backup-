import { InteractivePrompt } from '../components/InteractivePrompt';
import { BackButton } from '../components/BackButton';

interface ActReflectionPageProps {
  onNavigate: (page: string) => void;
}

export function ActReflectionPage({ onNavigate }: ActReflectionPageProps) {
  return (
    <div className="bg-gradient-to-b from-stone-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Psychedelic Integration — ACT-Based Reflection Set
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Acceptance and Commitment Therapy techniques for processing and integrating your psychedelic experience.
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg shadow-sm border border-blue-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Grounding & Safety Preface
            </h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Before beginning, pause. Take three slow breaths. Notice your feet on the ground, the weight of your body, and the space around you. If anything becomes overwhelming, step away and return when you feel steady again.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Readiness Check
            </h2>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center mt-1">
                  <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <circle cx="10" cy="10" r="3" />
                  </svg>
                </div>
                <p className="text-gray-700 flex-1">
                  What do you need right now to feel grounded enough to reflect?
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center mt-1">
                  <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <circle cx="10" cy="10" r="3" />
                  </svg>
                </div>
                <p className="text-gray-700 flex-1">
                  Rate your readiness from 1–10. If below 7, what small adjustment would help?
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Expanded Defusion Techniques
            </h2>
            <p className="text-gray-600 mb-6">
              Use any of the following when working with difficult thoughts:
            </p>
            <div className="space-y-4">
              <div className="border-l-4 border-teal-600 pl-6 py-3 bg-teal-50">
                <p className="text-gray-800">
                  <span className="font-semibold">Prefix Technique:</span> Prefix the thought with: "I am having the thought that…"
                </p>
              </div>
              <div className="border-l-4 border-teal-600 pl-6 py-3 bg-teal-50">
                <p className="text-gray-800">
                  <span className="font-semibold">Voice Modulation:</span> Say the thought slowly, quickly, or in a silly voice.
                </p>
              </div>
              <div className="border-l-4 border-teal-600 pl-6 py-3 bg-teal-50">
                <p className="text-gray-800">
                  <span className="font-semibold">Visualization:</span> Visualize the thought as words on a cloud drifting by.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Acceptance and Commitment Therapy (ACT) - 20 Prompts
            </h2>
            <div className="space-y-4">
              <InteractivePrompt
                framework="ACT"
                promptText="What difficult emotion did you face during your experience, and can you describe it without trying to change it?"
                promptNumber={1}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText="Which of your core values (e.g., honesty, kindness) did the journey highlight as most important?"
                promptNumber={2}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText="What is one small, values-based action you can take today that reflects your experience?"
                promptNumber={3}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText="If your struggle was a physical object, what would it look like, and how can you make room for it?"
                promptNumber={4}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText='What "mental hooks" or repetitive thoughts did you notice during your journey?'
                promptNumber={5}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText='How can you practice "defusion" by saying, "I am having the thought that..." rather than believing the thought is you?'
                promptNumber={6}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText='In the peak of the experience, what did "being present" feel like?'
                promptNumber={7}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText='What part of your life has become stagnant, and how can your experience provide the "committed action" to move forward?'
                promptNumber={8}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText='How can you accept the "ineffable" or confusing parts of the trip without needing to solve them?'
                promptNumber={9}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText='What does the "Observing Self" feel like compared to your "Thinking Self"?'
                promptNumber={10}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText='Describe a moment where you felt "psychological flexibility" during the session.'
                promptNumber={11}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText="What values were you neglecting before this experience?"
                promptNumber={12}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText="How can you treat yourself with the same compassion you felt for the universe/others during the trip?"
                promptNumber={13}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText="What are you willing to feel in order to live a life that matters to you?"
                promptNumber={14}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText='What "stories" about yourself did the psychedelic experience challenge?'
                promptNumber={15}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText='Write down three things you can do this week that align with your "new" or rediscovered values.'
                promptNumber={16}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText="How can you use your breath as an anchor to the present moment when integration gets tough?"
                promptNumber={17}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText='What does "willingness" mean to you now in the context of your healing journey?'
                promptNumber={18}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText="If you lived 100% in alignment with your values starting today, what would change first?"
                promptNumber={19}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="ACT"
                promptText='How can you honor the "pain" of the experience as a pointer toward what you care about?'
                promptNumber={20}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
            </div>
          </div>

          <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg shadow-sm border border-amber-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              Integration Note
            </h2>
            <p className="text-gray-700 leading-relaxed">
              These ACT-based techniques are designed to help you observe your thoughts and experiences without becoming overwhelmed by them. Remember that integration is a process, not a destination. Work at your own pace and honor your capacity in each moment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
