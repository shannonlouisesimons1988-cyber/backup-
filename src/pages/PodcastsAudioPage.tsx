import { Headphones } from 'lucide-react';
import { BackButton } from '../components/BackButton';

interface PodcastsAudioPageProps {
  onNavigate: (page: string) => void;
}

export function PodcastsAudioPage({ onNavigate }: PodcastsAudioPageProps) {
  return (
    <div className="bg-gradient-to-b from-stone-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mr-4">
              <Headphones className="text-amber-700" size={32} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
              Podcasts & Audio
            </h1>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Recent educational podcasts and audio recordings related to psychedelic therapy, trauma healing, and integration. All resources are evidence-based, trauma-informed, and non-biased.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 md:p-12">
          <div className="space-y-12">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b-2 border-amber-200 pb-3">
                Podcasts & Clinical Audio Discussions
              </h2>
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Ketamine, Psychedelic Therapy & Trauma Healing with Dr. Gregory Loewen
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    The Unapologetic MidLife Podcast, 2025
                  </p>
                  <p className="text-gray-600 leading-relaxed mb-3">
                    Trauma-informed discussion between LMHC Mindi Lobuzzetta and Dr. Gregory Loewen exploring ketamine therapy, trauma healing, and clinical insights. The conversation includes evidence-based clinical perspectives alongside positive patient-experience narratives. This episode provides a balanced view of ketamine-assisted therapy within a trauma-informed framework.
                  </p>
                  <a
                    href="https://podcasts.apple.com/us/podcast/ketamine-psychedelic-therapy-trauma-healing-with-dr/id1848760142?i=1000743957546"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-700 hover:text-amber-800 font-medium underline"
                  >
                    Listen on Apple Podcasts
                  </a>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    The Truth About Healing Complex PTSD with Psychedelics
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    Going Inside: Healing Trauma From the Inside Out, 2025
                  </p>
                  <p className="text-gray-600 leading-relaxed mb-3">
                    Psychiatrist Dr. Will Van Derveer discusses MDMA-assisted therapy, trauma recovery, and evidence-based approaches to complex PTSD. This deeply trauma-informed conversation provides balanced, non-sensational insights grounded in clinical research. The discussion covers therapeutic frameworks and practical considerations for complex trauma treatment.
                  </p>
                  <a
                    href="https://www.johnclarketherapy.com/podcast/tag/trauma-informed+therapy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-700 hover:text-amber-800 font-medium underline"
                  >
                    Listen on Going Inside Podcast
                  </a>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b-2 border-amber-200 pb-3">
                Practitioner Interviews & Trauma-Informed Perspectives
              </h2>
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Psychedelic-Assisted Therapist Sunny Strasburg — Interview
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    Psychedelic Scene Podcast, 2025
                  </p>
                  <p className="text-gray-600 leading-relaxed mb-3">
                    A trauma-aware conversation exploring integration, safety, and practitioner experience in psychedelic-assisted therapy. Licensed therapist Sunny Strasburg shares clinical insights on patient care, therapeutic frameworks, and best practices. This interview is grounded in real-world practitioner experience and maintains a non-biased, educational focus.
                  </p>
                  <a
                    href="https://psychedelicscene.com/2025/01/11/podcast-dr-gamble-hosts-psychedelic-assisted-therapist-sunny-strasburg/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-700 hover:text-amber-800 font-medium underline"
                  >
                    Listen on Psychedelic Scene
                  </a>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Psychedelic Institute Australia – Trauma & Neurobiology Episodes
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 italic">
                    The GP Show, 2024–2025
                  </p>
                  <p className="text-gray-600 leading-relaxed mb-3">
                    Clinical psychologist Dr. Petra Skeffington discusses trauma, PTSD, and the neurobiology of trauma from an evidence-based perspective. These episodes provide trauma-informed and clinically grounded insights without sensationalism. The series covers psychological frameworks essential for understanding trauma treatment and recovery.
                  </p>
                  <a
                    href="https://www.psychedelicinstitute.com.au/podcasts"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-700 hover:text-amber-800 font-medium underline"
                  >
                    Listen on Psychedelic Institute Australia
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-stone-100 border border-stone-200 rounded-lg p-6">
          <p className="text-sm text-gray-600 leading-relaxed">
            All podcast resources are from licensed clinical practitioners, peer-reviewed researchers, and reputable educational platforms. These materials are provided for educational purposes and reflect current evidence-based approaches to trauma-informed psychedelic therapy.
          </p>
        </div>
      </div>
    </div>
  );
}
