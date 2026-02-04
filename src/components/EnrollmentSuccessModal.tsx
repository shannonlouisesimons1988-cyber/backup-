import { CheckCircle2, X } from 'lucide-react';

interface EnrollmentSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupName: string;
}

export function EnrollmentSuccessModal({ isOpen, onClose, groupName }: EnrollmentSuccessModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 relative animate-fade-in">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-mist-400 hover:text-mist-600 transition-colors"
          aria-label="Close"
        >
          <X size={24} strokeWidth={1.5} />
        </button>

        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-eucalyptus-500 to-emerald-500 rounded-full mb-6">
            <CheckCircle2 className="text-white" size={40} strokeWidth={2} />
          </div>

          <h2 className="font-serif text-3xl font-medium text-forest-900 mb-4">
            Welcome to the Circle!
          </h2>

          <p className="text-lg text-mist-700 mb-6 leading-relaxed">
            You've successfully enrolled in <strong>{groupName}</strong>.
            You'll receive a confirmation email with the Zoom link and all the details shortly.
          </p>

          <div className="bg-eucalyptus-50 rounded-2xl p-6 mb-8 border border-eucalyptus-200">
            <h3 className="font-medium text-forest-900 mb-3">What's Next?</h3>
            <ul className="text-sm text-mist-700 space-y-2 text-left">
              <li className="flex items-start">
                <span className="text-eucalyptus-600 mr-2">•</span>
                <span>Check your email for the Zoom link and meeting details</span>
              </li>
              <li className="flex items-start">
                <span className="text-eucalyptus-600 mr-2">•</span>
                <span>Mark your calendar for the session time</span>
              </li>
              <li className="flex items-start">
                <span className="text-eucalyptus-600 mr-2">•</span>
                <span>Join a few minutes early to settle in</span>
              </li>
            </ul>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-eucalyptus-600 text-white py-4 px-6 rounded-xl hover:bg-eucalyptus-700 transition-all font-medium shadow-sm hover:shadow-md"
          >
            Got It!
          </button>
        </div>
      </div>
    </div>
  );
}
