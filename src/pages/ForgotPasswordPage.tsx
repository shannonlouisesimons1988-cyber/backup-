import { useState } from 'react';
import { Mail, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { BackButton } from '../components/BackButton';

interface ForgotPasswordPageProps {
  onNavigate: (page: string) => void;
}

export function ForgotPasswordPage({ onNavigate }: ForgotPasswordPageProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { resetPassword } = useAuth();
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await resetPassword(email);

      if (error) {
        showToast(
          'We encountered an issue sending the reset link. Please check your email address and try again.',
          'error'
        );
      } else {
        setSent(true);
        showToast(
          'Password reset link sent! Please check your email inbox.',
          'success'
        );
      }
    } catch (err) {
      showToast(
        'Something went wrong. Please try again in a moment.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sand-50 to-eucalyptus-50 py-12 px-4">
      <div className="max-w-md mx-auto">
        <BackButton onNavigate={onNavigate} />

        <div className="bg-white rounded-2xl shadow-xl p-8 mt-8 border border-sand-200">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-eucalyptus-100 rounded-full mb-4">
              <Mail className="text-eucalyptus-600" size={32} />
            </div>
            <h1 className="text-3xl font-serif font-semibold text-forest-900 mb-2">
              Reset Your Password
            </h1>
            <p className="text-mist-700 leading-relaxed">
              {sent
                ? "We've sent you a link to reset your password. Please check your email."
                : "Enter your email address and we'll send you a link to reset your password."
              }
            </p>
          </div>

          {!sent ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-forest-900 mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent transition-all"
                  required
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-eucalyptus-600 text-white py-3 rounded-lg hover:bg-eucalyptus-700 transition-all shadow-md hover:shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="text-mist-600 hover:text-eucalyptus-600 transition-colors text-sm font-medium inline-flex items-center"
                >
                  <ArrowLeft size={16} className="mr-1" />
                  Back to Home
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-lg p-4">
                <p className="text-eucalyptus-900 text-sm leading-relaxed">
                  The reset link will expire in <strong>1 hour</strong>. If you don't see the email, please check your spam folder.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    setSent(false);
                    setEmail('');
                  }}
                  className="w-full bg-white text-eucalyptus-700 border-2 border-eucalyptus-600 py-3 rounded-lg hover:bg-eucalyptus-50 transition-all font-medium"
                >
                  Send Another Link
                </button>

                <button
                  onClick={() => onNavigate('home')}
                  className="w-full text-mist-600 hover:text-eucalyptus-600 transition-colors py-2 font-medium"
                >
                  Return to Home
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 text-center text-sm text-mist-600">
          <p>
            Having trouble? <a href="mailto:support@mindatlas.com" className="text-eucalyptus-600 hover:text-eucalyptus-700 font-medium">Contact Support</a>
          </p>
        </div>
      </div>
    </div>
  );
}
