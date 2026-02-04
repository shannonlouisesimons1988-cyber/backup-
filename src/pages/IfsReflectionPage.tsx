import { BackButton } from '../components/BackButton';
import { InteractivePrompt } from '../components/InteractivePrompt';

interface IfsReflectionPageProps {
  onNavigate: (page: string) => void;
}

export function IfsReflectionPage({ onNavigate }: IfsReflectionPageProps) {
  return (
    <div className="bg-gradient-to-b from-stone-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Psychedelic Integration — Internal Family Systems (IFS) Reflection Set
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Meeting your inner parts with curiosity and care through trauma-informed IFS practices.
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <p className="text-gray-700 leading-relaxed mb-6">
              Psychedelic experiences can bring different "parts" of us into clearer view — protectors, critics, inner children, exiles, and the deeper Self that holds calm, clarity, and compassion. Internal Family Systems (IFS) offers a supportive way to explore these inner relationships without forcing anything or digging too quickly.
            </p>
            <p className="text-gray-700 leading-relaxed">
              These prompts are designed to help you meet your parts with curiosity and care. Move slowly. Pause whenever needed. You're invited to choose the prompts that feel safe and skip the ones that don't. Your pace is the right pace.
            </p>
          </div>

          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg shadow-sm border border-emerald-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">🌱</span>
              Trauma-Informed Recommendations
            </h2>
            <div className="space-y-4">
              <div className="border-l-4 border-emerald-600 pl-6 py-3 bg-white rounded-r">
                <p className="text-gray-800">
                  <span className="font-semibold">Choice first.</span> You never need to answer all prompts. Let your system guide you.
                </p>
              </div>
              <div className="border-l-4 border-emerald-600 pl-6 py-3 bg-white rounded-r">
                <p className="text-gray-800">
                  <span className="font-semibold">Go gently with Exiles.</span> If something feels too intense, step back and return to grounding.
                </p>
              </div>
              <div className="border-l-4 border-emerald-600 pl-6 py-3 bg-white rounded-r">
                <p className="text-gray-800">
                  <span className="font-semibold">Stay in Self energy.</span> If you feel blended or overwhelmed, pause and reconnect with breath, body, or environment.
                </p>
              </div>
              <div className="border-l-4 border-emerald-600 pl-6 py-3 bg-white rounded-r">
                <p className="text-gray-800">
                  <span className="font-semibold">No forced memory retrieval.</span> Only explore what naturally arises.
                </p>
              </div>
              <div className="border-l-4 border-emerald-600 pl-6 py-3 bg-white rounded-r">
                <p className="text-gray-800">
                  <span className="font-semibold">Use grounding practices.</span> A few slow breaths, feeling your feet, or placing a hand on your chest can help regulate your nervous system.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <span className="mr-2">✨</span>
              IFS Integration Prompts (Trauma-Informed Edition)
            </h2>
            <div className="space-y-4">
              <InteractivePrompt
                framework="IFS"
                promptText="Which part of you showed up most clearly during the journey, and how did you know it was there?"
                promptNumber={1}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="What does that part need from your Self right now to feel safe, seen, or understood?"
                promptNumber={2}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="If a younger part appeared, what tone or message did it offer — and how can you respond with gentleness?"
                promptNumber={3}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="Notice a Manager part involved in your integration. What is it trying to protect you from, and how can you reassure it?"
                promptNumber={4}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="If a Firefighter part showed up, what discomfort or pain might it be trying to soothe?"
                promptNumber={5}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="Which qualities of Self (calm, curiosity, compassion, clarity, confidence) felt most accessible during your experience?"
                promptNumber={6}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="How can you bring curiosity — not pressure — to a part that felt scared or overwhelmed?"
                promptNumber={7}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="If any tender or vulnerable parts surfaced, what would offering presence look like in a way that feels safe for you?"
                promptNumber={8}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="Visualize a Protector you met. What appreciation can you offer it, and what might it need to feel less burdened?"
                promptNumber={9}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="What would Self-leadership look like for you today — even in a small, simple way?"
                promptNumber={10}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="Is there a part that feels skeptical or unsure about the insights you gained? What does it need to feel included?"
                promptNumber={11}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="If a part had a color, texture, or shape during the journey, how would you describe it?"
                promptNumber={12}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="How does your Inner Critic feel about the psychedelic experience, and what might it be protecting you from?"
                promptNumber={13}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="Is there a part that feels unworthy or unsure about receiving healing? How can you meet it with compassion?"
                promptNumber={14}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText='Ask a dominant part: "What are you trying to protect me from right now?"'
                promptNumber={15}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="What would a gentle, sustainable daily check-in with your parts look like?"
                promptNumber={16}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="Did you experience a moment where a part blended with you? What helped you return to Self energy?"
                promptNumber={17}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="Which part of you feels hopeful or excited about the future? What does it want you to know?"
                promptNumber={18}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="Imagine a conversation between two parts about the meaning of your experience. What do they want from each other?"
                promptNumber={19}
                borderColor="border-teal-500"
                bgColor="bg-teal-50"
              />
              <InteractivePrompt
                framework="IFS"
                promptText="When life becomes stressful, what practices help you return to Self-leadership?"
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
              These IFS-based prompts are designed to help you explore your internal system with compassion and safety. Remember that integration is not about fixing yourself—it's about building a relationship with all your parts. Honor whatever emerges, and trust your system's wisdom about what to explore and when.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
