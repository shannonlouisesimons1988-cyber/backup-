import { BookOpen, Microscope, Brain, Users } from 'lucide-react';
import { BackButton } from '../components/BackButton';

interface EvidenceEducationPageProps {
  onNavigate: (page: string) => void;
}

export function EvidenceEducationPage({ onNavigate }: EvidenceEducationPageProps) {
  return (
    <div className="bg-gradient-to-b from-stone-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Evidence-Based Education
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Grounded in scientific research and clinical evidence, our educational approach combines
            cutting-edge neuroscience with practical wisdom.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Our Educational Approach
          </h2>
          <p className="text-gray-600 leading-relaxed mb-6">
            We believe in providing information that is both scientifically rigorous and practically
            applicable. Our educational content draws from peer-reviewed research, clinical trials,
            and the accumulated wisdom of experienced practitioners and integration specialists.
          </p>
          <p className="text-gray-600 leading-relaxed">
            Whether you're new to psychedelic exploration or have years of experience, our
            evidence-based approach ensures you have access to accurate, up-to-date information
            to make informed decisions about your journey.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="flex items-center mb-4">
              <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mr-4">
                <Microscope className="text-blue-700" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Scientific Research
              </h3>
            </div>
            <p className="text-gray-600 mb-4">
              Understanding the latest findings from psychedelic science research institutions
              worldwide.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li>• Clinical trial results</li>
              <li>• Neuroplasticity and brain function</li>
              <li>• Therapeutic applications</li>
              <li>• Safety and contraindications</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="flex items-center mb-4">
              <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mr-4">
                <Brain className="text-green-700" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Psychological Frameworks
              </h3>
            </div>
            <p className="text-gray-600 mb-4">
              Integrating established psychological principles with psychedelic experiences.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li>• Therapeutic models</li>
              <li>• Integration frameworks</li>
              <li>• Trauma-informed approaches</li>
              <li>• Behavioral change theory</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="flex items-center mb-4">
              <div className="bg-amber-100 w-12 h-12 rounded-full flex items-center justify-center mr-4">
                <BookOpen className="text-amber-700" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Historical Context
              </h3>
            </div>
            <p className="text-gray-600 mb-4">
              Learning from indigenous wisdom and the rich history of psychedelic use.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li>• Traditional practices</li>
              <li>• Cultural contexts</li>
              <li>• Historical research</li>
              <li>• Modern renaissance</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="flex items-center mb-4">
              <div className="bg-purple-100 w-12 h-12 rounded-full flex items-center justify-center mr-4">
                <Users className="text-purple-700" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Practical Integration
              </h3>
            </div>
            <p className="text-gray-600 mb-4">
              Applying research insights to real-world integration and personal growth.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li>• Integration practices</li>
              <li>• Lifestyle changes</li>
              <li>• Community support</li>
              <li>• Ongoing development</li>
            </ul>
          </div>
        </div>

        <div className="bg-stone-100 border border-stone-200 rounded-lg p-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Continuing Education
          </h3>
          <p className="text-gray-600 leading-relaxed mb-4">
            The field of psychedelic science is rapidly evolving. We are committed to staying
            current with the latest research, updating our educational materials regularly, and
            providing ongoing learning opportunities for our community.
          </p>
          <p className="text-gray-600 leading-relaxed">
            Our educational content includes research summaries, video courses, guided readings,
            and interactive workshops designed to deepen your understanding at your own pace.
          </p>
        </div>
      </div>
    </div>
  );
}
