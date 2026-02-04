import { Users } from 'lucide-react';
import { BackButton } from '../components/BackButton';
import { PeerCircleSignupForm } from '../components/forms/PeerCircleSignupForm';

interface JoinPeerCirclePageProps {
  onNavigate: (page: string) => void;
}

export function JoinPeerCirclePage({ onNavigate }: JoinPeerCirclePageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-sand-50">
      <div className="relative overflow-hidden bg-gradient-to-b from-eucalyptus-100 to-white mb-12">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage: 'url(https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1920)',
            filter: 'blur(3px)',
            transform: 'scale(1.1)'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-eucalyptus-50/60 to-white"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <Users className="w-14 h-14 text-eucalyptus-600 mx-auto mb-6 drop-shadow" />
            <h1 className="text-4xl md:text-5xl font-serif font-medium text-forest-900 mb-3 drop-shadow-sm">
              Join a Peer Circle
            </h1>
            <p className="text-lg md:text-xl text-mist-800 max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
              Connect with others navigating integration. Share, listen, and grow together in a safe, facilitated space.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <BackButton onNavigate={onNavigate} />

        <div className="prose prose-slate max-w-none mb-8">
          <div className="bg-white rounded-xl p-6 border border-sand-200 shadow-sm">
            <h2 className="text-2xl font-serif font-medium text-forest-900 mb-4">
              What to Expect
            </h2>
            <ul className="space-y-3 text-mist-700">
              <li className="flex items-start">
                <span className="text-eucalyptus-600 mr-2">•</span>
                <span><strong>Facilitated Sharing Circles:</strong> Meet weekly with 6-8 peers in a structured, supportive environment</span>
              </li>
              <li className="flex items-start">
                <span className="text-eucalyptus-600 mr-2">•</span>
                <span><strong>Trauma-Informed Approach:</strong> Our facilitators create safety through clear boundaries and respectful practices</span>
              </li>
              <li className="flex items-start">
                <span className="text-eucalyptus-600 mr-2">•</span>
                <span><strong>Confidential Space:</strong> What's shared in circle stays in circle</span>
              </li>
              <li className="flex items-start">
                <span className="text-eucalyptus-600 mr-2">•</span>
                <span><strong>No Pressure:</strong> Share as much or as little as feels comfortable</span>
              </li>
            </ul>
          </div>
        </div>

        <PeerCircleSignupForm />
      </div>
    </div>
  );
}
