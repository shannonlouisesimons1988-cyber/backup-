import { Heart, Compass, Shield, Wind, Sparkles, AlertCircle } from 'lucide-react';
import { BackButton } from '../components/BackButton';

interface EducationPageProps {
  onNavigate: (page: string) => void;
}

export function EducationPage({ onNavigate }: EducationPageProps) {
  return (
    <div className="bg-gradient-to-b from-stone-50 to-white min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-serif font-medium text-forest-900 mb-6">
            Navigating the Journey: FAQ & Resources
          </h1>
          <p className="text-xl text-mist-800 max-w-3xl mx-auto leading-relaxed">
            Healing is not a linear process. Whether you are curious about psychedelic-assisted therapy or are currently in the integration phase, this space is designed to provide clarity, safety, and evidence-based answers.
          </p>
        </div>

        <div className="bg-gradient-to-r from-eucalyptus-50 to-teal-50 rounded-xl shadow-md border border-eucalyptus-200 p-8 mb-12">
          <div className="flex items-center gap-3 mb-6">
            <Sparkles className="text-eucalyptus-600" size={32} />
            <h2 className="text-3xl font-serif font-medium text-forest-900">
              Quick Tips for the Journey
            </h2>
          </div>
          <p className="text-mist-800 leading-relaxed mb-6">
            Before diving into the questions below, keep these "Golden Rules" of psychedelic work close to your heart:
          </p>
          <div className="space-y-4">
            <div className="flex items-start gap-3 bg-white p-5 rounded-lg">
              <Shield className="text-eucalyptus-600 flex-shrink-0 mt-1" size={22} />
              <div>
                <h3 className="font-semibold text-forest-900 mb-1">Set & Setting</h3>
                <p className="text-mist-700 text-sm">
                  Your mindset and your physical environment are the foundation of your safety. Ensure you are in a comfortable, private space with a trusted presence.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-white p-5 rounded-lg">
              <Heart className="text-rose-500 flex-shrink-0 mt-1" size={22} />
              <div>
                <h3 className="font-semibold text-forest-900 mb-1">Be Open to Experience</h3>
                <p className="text-mist-700 text-sm">
                  Whatever arises—whether joy, grief, or confusion—try to welcome it. Every emotion is a messenger.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-white p-5 rounded-lg">
              <Compass className="text-amber-600 flex-shrink-0 mt-1" size={22} />
              <div>
                <h3 className="font-semibold text-forest-900 mb-1">Remain Curious</h3>
                <p className="text-mist-700 text-sm">
                  Instead of resisting a difficult thought, ask it: "What are you here to show me?"
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-white p-5 rounded-lg">
              <Shield className="text-blue-600 flex-shrink-0 mt-1" size={22} />
              <div>
                <h3 className="font-semibold text-forest-900 mb-1">Anchor if Needed</h3>
                <p className="text-mist-700 text-sm">
                  If the experience feels too intense, find an "anchor"—the feeling of your feet on the floor, a soft blanket, or a calming scent.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-white p-5 rounded-lg">
              <Wind className="text-teal-600 flex-shrink-0 mt-1" size={22} />
              <div>
                <h3 className="font-semibold text-forest-900 mb-1">Breath is Your Friend</h3>
                <p className="text-mist-700 text-sm">
                  Deep, slow breathing is your biological remote control to calm the nervous system.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-white p-5 rounded-lg">
              <Heart className="text-eucalyptus-600 flex-shrink-0 mt-1" size={22} />
              <div>
                <h3 className="font-semibold text-forest-900 mb-1">Seek Support</h3>
                <p className="text-mist-700 text-sm">
                  You do not have to do this alone. Always work with qualified guides or therapists for preparation and integration.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t-4 border-sand-300 mb-12"></div>

        <div className="mb-10">
          <h2 className="text-3xl font-serif font-medium text-forest-900 mb-8 text-center">
            Frequently Asked Questions
          </h2>

          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-sand-200 p-6">
              <h3 className="text-xl font-semibold text-forest-900 mb-3">
                1. Is psychedelic therapy safe?
              </h3>
              <p className="text-mist-800 leading-relaxed">
                Evidence-based research (including trials from Johns Hopkins and Imperial College) shows that in a controlled clinical setting, classic psychedelics like psilocybin have a high safety profile. Safety is ensured through rigorous screening for heart conditions or history of psychosis, and by the presence of trained facilitators to manage emotional "surges."
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-sand-200 p-6">
              <h3 className="text-xl font-semibold text-forest-900 mb-3">
                2. Can psychedelics "cure" depression or PTSD?
              </h3>
              <p className="text-mist-800 leading-relaxed">
                While "cure" is a strong word, clinical data shows that these medicines act as powerful catalysts. They create a "neuroplastic window" where the brain can move out of rigid, painful patterns. The lasting relief comes from the work you do <em>during</em> and <em>after</em> the session in integration.
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-sand-200 p-6">
              <h3 className="text-xl font-semibold text-forest-900 mb-3">
                3. What is a "Bad Trip"?
              </h3>
              <p className="text-mist-800 leading-relaxed">
                In trauma-informed care, we prefer the term "Challenging Breakthrough." A difficult experience often occurs when the mind encounters a suppressed memory or fear. With proper guidance, these moments can be the most transformative parts of the healing process.
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-sand-200 p-6">
              <h3 className="text-xl font-semibold text-forest-900 mb-3">
                4. Will I lose control?
              </h3>
              <p className="text-mist-800 leading-relaxed">
                You may experience a "loosening" of your usual sense of self (often called ego-dissolution). While this can feel unusual, you remain the observer of the experience. A safe setting and a trusted guide are there to ensure you remain physically and emotionally protected.
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-sand-200 p-6">
              <h3 className="text-xl font-semibold text-forest-900 mb-3">
                5. How many sessions are usually required?
              </h3>
              <p className="text-mist-800 leading-relaxed">
                Unlike daily medications, psychedelic-assisted therapy usually involves 1 to 3 "dosing" sessions, each preceded by preparation and followed by several integration sessions to ground the insights.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 border-l-4 border-yellow-400 rounded-lg p-6 flex items-start gap-4">
          <AlertCircle className="text-yellow-700 flex-shrink-0 mt-1" size={24} />
          <div>
            <h3 className="font-semibold text-yellow-900 mb-2">Disclaimer</h3>
            <p className="text-yellow-800 text-sm leading-relaxed">
              This information is for educational purposes and does not constitute medical advice. Always consult with a licensed healthcare professional before engaging in psychedelic treatments.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
