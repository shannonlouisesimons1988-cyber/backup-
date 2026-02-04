import { Target } from 'lucide-react';
import { BackButton } from '../components/BackButton';

interface MissionPageProps {
  onNavigate: (page: string) => void;
}

export function MissionPage({ onNavigate }: MissionPageProps) {
  return (
    <div className="bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
            <Target className="text-green-700" size={32} />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-6">Our Mission</h1>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-8 mb-12">
          <p className="text-xl text-gray-800 leading-relaxed text-center">
            To empower individuals to transform psychedelic insights into meaningful, sustainable
            change through education, connection and reflective practice — all held within a
            trauma-informed, holistic and non-judgemental environment.
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-stone-50 p-6 rounded-lg border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Education</h2>
            <p className="text-gray-700 leading-relaxed">
              We provide evidence-based resources and guidance to help you understand and integrate
              your experiences with clarity and confidence.
            </p>
          </div>

          <div className="bg-stone-50 p-6 rounded-lg border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Connection</h2>
            <p className="text-gray-700 leading-relaxed">
              Through peer circles and one-to-one sessions, we foster authentic relationships and
              shared experiences that support your healing journey.
            </p>
          </div>

          <div className="bg-stone-50 p-6 rounded-lg border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Reflective Practice</h2>
            <p className="text-gray-700 leading-relaxed">
              We offer tools and prompts to help you explore your inner world, process insights,
              and translate understanding into meaningful action.
            </p>
          </div>

          <div className="bg-stone-50 p-6 rounded-lg border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Trauma-Informed & Holistic</h2>
            <p className="text-gray-700 leading-relaxed">
              Every aspect of our approach recognises the interconnection of mind, body and spirit,
              and honours the impact of past experiences on present healing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
