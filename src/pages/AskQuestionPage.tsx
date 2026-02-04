import { HelpCircle } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { FAQSubmissionForm } from '../components/forms/FAQSubmissionForm';

interface AskQuestionPageProps {
  onNavigate: (page: string) => void;
}

export function AskQuestionPage({ onNavigate }: AskQuestionPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-sand-50">
      <div className="relative overflow-hidden bg-gradient-to-b from-amber-100 to-white mb-12">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage: 'url(https://images.pexels.com/photos/1509428/pexels-photo-1509428.jpeg?auto=compress&cs=tinysrgb&w=1920)',
            filter: 'blur(3px)',
            transform: 'scale(1.1)'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-amber-50/60 to-white"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <HelpCircle className="w-14 h-14 text-amber-600 mx-auto mb-6 drop-shadow" />
            <h1 className="text-4xl md:text-5xl font-serif font-medium text-forest-900 mb-3 drop-shadow-sm">
              Ask a Question
            </h1>
            <p className="text-lg md:text-xl text-mist-800 max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
              Your questions help us build a more comprehensive FAQ. Submit anything you'd like to know about MindAtlas.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <BackButton onNavigate={onNavigate} />

        <div className="prose prose-slate max-w-none mb-8">
          <div className="bg-white rounded-xl p-6 border border-sand-200 shadow-sm">
            <h2 className="text-2xl font-serif font-medium text-forest-900 mb-4">
              How It Works
            </h2>
            <ul className="space-y-3 text-mist-700">
              <li className="flex items-start">
                <span className="text-amber-600 mr-2">•</span>
                <span><strong>Submit Your Question:</strong> Ask anything about our services, approach, or integration practices</span>
              </li>
              <li className="flex items-start">
                <span className="text-amber-600 mr-2">•</span>
                <span><strong>We Review:</strong> Our team carefully considers each question</span>
              </li>
              <li className="flex items-start">
                <span className="text-amber-600 mr-2">•</span>
                <span><strong>Get a Response:</strong> Questions may be added to our FAQ with thoughtful answers</span>
              </li>
              <li className="flex items-start">
                <span className="text-amber-600 mr-2">•</span>
                <span><strong>Anonymous Option:</strong> Choose to submit without identifying information</span>
              </li>
            </ul>
          </div>
        </div>

        <FAQSubmissionForm />
      </div>
    </div>
  );
}
