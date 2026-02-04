import { X } from 'lucide-react';
import { AuthModal } from './auth/AuthModal';
import { useState } from 'react';

interface LoginPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  pageName: string;
}

export function LoginPromptModal({ isOpen, onClose, pageName }: LoginPromptModalProps) {
  const [showAuthModal, setShowAuthModal] = useState(false);

  if (!isOpen) return null;

  const getPageDisplayName = (page: string) => {
    const names: Record<string, string> = {
      'hub': 'Integration Hub',
      'bookings': 'Bookings',
      'circles': 'Peer Circles',
      'downloads': 'Downloads',
      'mood-tracker': 'Mood Tracker',
      'modality-matcher': 'Modality Matcher',
      'id-core-beliefs': 'I.D. Core Beliefs Assessment',
      'id-core-belief-results': 'Core Beliefs Results',
      'facilitator-dashboard': 'Facilitator Dashboard',
      'clinic-dashboard': 'Clinic Dashboard',
      'admin-dashboard': 'Admin Dashboard',
    };
    return names[page] || page;
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={20} />
          </button>

          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-eucalyptus-500 to-mist-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>

            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              Login Required
            </h2>
            <p className="text-slate-600">
              You need to be logged in to access <span className="font-semibold">{getPageDisplayName(pageName)}</span>.
            </p>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => setShowAuthModal(true)}
              className="w-full bg-gradient-to-r from-eucalyptus-500 to-mist-500 text-white py-3 rounded-md hover:from-eucalyptus-600 hover:to-mist-600 transition-all font-semibold shadow-md hover:shadow-lg"
            >
              Login / Sign Up
            </button>

            <button
              onClick={onClose}
              className="w-full bg-slate-100 text-slate-700 py-3 rounded-md hover:bg-slate-200 transition-colors font-medium"
            >
              Skip for now
            </button>
          </div>

          <p className="text-xs text-slate-500 text-center mt-4">
            Create a free account to unlock personalized features and track your integration journey
          </p>
        </div>
      </div>

      {showAuthModal && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => {
            setShowAuthModal(false);
            onClose();
          }}
        />
      )}
    </>
  );
}
