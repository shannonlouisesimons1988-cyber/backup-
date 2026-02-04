import { Heart, AlertCircle, Sparkles } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { InteractivePrompt } from '../components/InteractivePrompt';

interface SomaticReflectionPageProps {
  onNavigate: (page: string) => void;
}

export function SomaticReflectionPage({ onNavigate }: SomaticReflectionPageProps) {

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Heart className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Somatic & Body-Based Integration Journal
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            A grounding, trauma-informed way to listen to your body after a psychedelic experience
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <p className="text-lg text-gray-700 leading-relaxed mb-6">
            The body often remembers what the mind cannot yet name. After a psychedelic journey,
            sensations, emotions, and subtle shifts can linger in the nervous system. Somatic integration
            invites you to explore these experiences gently, with curiosity rather than pressure.
          </p>
          <p className="text-lg text-gray-700 leading-relaxed">
            These prompts help you reconnect with your body in a way that feels safe, grounded, and
            empowering. Move slowly. Pause often. You're invited to choose only the prompts that feel
            supportive — your body's pace is the right pace.
          </p>
        </div>

        <div className="bg-green-50 border-l-4 border-green-600 rounded-lg p-6 mb-8">
          <div className="flex items-start">
            <AlertCircle className="w-6 h-6 text-green-600 mr-3 flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Trauma-Informed Recommendations
              </h2>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start">
                  <span className="font-semibold mr-2">Stay within your window of tolerance.</span>
                  <span>If a sensation becomes overwhelming, pause and return to grounding.</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold mr-2">Use titration and pendulation.</span>
                  <span>Move between difficult and pleasant sensations to avoid flooding.</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold mr-2">No forcing.</span>
                  <span>If your body doesn't respond or feels numb, that's a valid experience.</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold mr-2">Ground first, reflect second.</span>
                  <span>A few breaths, feet on the floor, or a hand on the chest can help regulate the system.</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold mr-2">Choice is central.</span>
                  <span>Skip any prompt that feels too activating.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center mb-6">
            <Sparkles className="w-6 h-6 text-green-600 mr-3" />
            <h2 className="text-2xl font-bold text-gray-900">
              Somatic & Body-Based Prompts (Trauma-Informed Edition)
            </h2>
          </div>

          <div className="space-y-4">
            <InteractivePrompt
              framework="Somatic"
              promptText="Notice any lingering sensations from the experience — warmth, tension, tingling, or stillness. Where do you feel them?"
              promptNumber={1}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="If that sensation could express a message or need, what might it be communicating?"
              promptNumber={2}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="What movement — stretching, walking, gentle shaking, dancing — helps you feel more grounded right now?"
              promptNumber={3}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="Slowly scan your body from head to toe. Where does your breath feel most free or spacious today?"
              promptNumber={4}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="When you recall a specific insight, what shifts (if any) do you notice in your chest, heart rate, or breathing?"
              promptNumber={5}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText='How would you describe the "texture" or quality of the peace you felt in your body during the journey?'
              promptNumber={6}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="Where does fear or activation tend to live in your body, and how did the medicine interact with that area?"
              promptNumber={7}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="Try a brief titration: notice a difficult sensation for a few seconds, then a pleasant or neutral one. What changes?"
              promptNumber={8}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="Identify a somatic resource — a place in your body that feels safe, neutral, or steady. How can you return to it?"
              promptNumber={9}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="What happens in your body when you try to put the experience into words?"
              promptNumber={10}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="What posture or shape represents the version of yourself you're growing into?"
              promptNumber={11}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="Did you experience any somatic releases (crying, shaking, yawning, warmth) during the session? What did they feel like?"
              promptNumber={12}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="How can grounding practices — feet on the floor, slow breathing, touch — support you when post-journey anxiety arises?"
              promptNumber={13}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="Notice your gut area. Does it feel more expanded, contracted, neutral, or something else?"
              promptNumber={14}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="What physical boundary (rest, space, slowing down) would support your integration right now?"
              promptNumber={15}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="How does your nervous system feel today compared to before the journey — more activated, calmer, heavier, lighter?"
              promptNumber={16}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="If your emotional state had a temperature, what would it be? Warm, cool, neutral, fluctuating?"
              promptNumber={17}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="If your body were an instrument, how would it be tuned — tight, loose, resonant, muted, balanced?"
              promptNumber={18}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="What comfort does your body crave most right now — warmth, weight, stillness, movement, touch, or something else?"
              promptNumber={19}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
            <InteractivePrompt
              framework="Somatic"
              promptText="Spend a few minutes noticing your heartbeat. What sensations, emotions, or images arise as you listen inward?"
              promptNumber={20}
              borderColor="border-green-500"
              bgColor="bg-green-50"
            />
          </div>
        </div>

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <p className="text-gray-700 text-center italic">
            Remember: Integration is not a race. Return to these prompts as often as you need.
            Your body's wisdom unfolds in its own time.
          </p>
        </div>
      </div>
    </div>
  );
}
