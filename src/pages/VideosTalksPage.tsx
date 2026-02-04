import { Video } from 'lucide-react';
import { BackButton } from '../components/BackButton';

interface VideosTalksPageProps {
  onNavigate: (page: string) => void;
}

export function VideosTalksPage({ onNavigate }: VideosTalksPageProps) {
  return (
    <div className="bg-gradient-to-b from-stone-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mr-4">
              <Video className="text-green-700" size={32} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
              Videos & Talks
            </h1>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Recent educational videos and talks related to psychedelic science, trauma-informed therapy, and integration. All resources are evidence-based, trauma-informed, and non-biased.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 md:p-12">
          <div className="space-y-12">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b-2 border-green-200 pb-3">
                Videos & Clinical Talks
              </h2>
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Psychedelic-Assisted Therapy, Trauma Healing & Midlife Transformation
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    YouTube, 2025
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    A trauma-informed discussion with Jenna Witkowski, LCSW, covering clinical trials, trauma healing, and emerging psychedelic research. This conversation explores the intersection of psychedelic-assisted therapy and trauma healing with a focus on midlife transformation. The presentation emphasizes evidence-based approaches and clinical best practices.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Trauma-Focused Therapy Using Psychedelics: What Does It Take to Support Deep Healing?
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    Living Medicine Institute, 2025
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Trauma therapist Karen Sprinkel explores EMDR, IFS, Somatic Experiencing, and psychedelic-assisted modalities for complex trauma. The talk examines integrative approaches to trauma healing and the specific requirements for supporting deep therapeutic work. This presentation provides practical insights into trauma-informed psychedelic therapy frameworks.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b-2 border-green-200 pb-3">
                Conference Talks & Academic Presentations
              </h2>
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Psychedelic Science 2025 Trauma-Informed Clinical Panels
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    Psychedelic Science 2025
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Features leading trauma researchers including Rachel Yehuda, Bessel van der Kolk, and Anne Wagner discussing evidence-based psychedelic therapy. These clinical panels examine the latest research on trauma-informed approaches to psychedelic-assisted therapy. The presentations synthesize decades of trauma research with emerging psychedelic science.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Trauma-Informed Care in Psychedelic Therapy Research
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    Neuropsychiatric Disease & Treatment, 2024
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    A presentation based on a peer-reviewed literature review examining trauma-informed psychotherapy approaches in psychedelic therapy. This academic talk synthesizes current research on implementing trauma-informed principles within psychedelic therapy settings. The presentation provides evidence-based recommendations for clinical practice and research design.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-stone-100 border border-stone-200 rounded-lg p-6">
          <p className="text-sm text-gray-600 leading-relaxed">
            All video resources are from reputable educational institutions, peer-reviewed conferences, and licensed clinical practitioners. These materials are provided for educational purposes and reflect current evidence-based approaches to trauma-informed psychedelic therapy.
          </p>
        </div>
      </div>
    </div>
  );
}
