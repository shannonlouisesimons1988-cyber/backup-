import { useState } from 'react';
import { Lock, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { BackButton } from '../components/BackButton';

interface ResetPasswordPageProps {
  onNavigate: (page: string) => void;
}

export function ResetPasswordPage({ onNavigate }: ResetPasswordPageProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { updatePassword } = useAuth();
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      showToast('Passwords do not match. Please try again.', 'error');
      return;
    }

    if (password.length < 6) {
      showToast('Password must be at least 6 characters long.', 'warning');
      return;
    }

    setLoading(true);

    try {
      const { error } = await updatePassword(password);

      if (error) {
        showToast(
          'We encountered an issue updating your password. Please try again or request a new reset link.',
          'error'
        );
      } else {
        setSuccess(true);
        showToast('Your password has been updated successfully!', 'success');
        setTimeout(() => {
          onNavigate('home');
        }, 3000);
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
              {success ? (
                <Check className="text-eucalyptus-600" size={32} />
              ) : (
                <Lock className="text-eucalyptus-600" size={32} />
              )}
            </div>
            <h1 className="text-3xl font-serif font-semibold text-forest-900 mb-2">
              {success ? 'Password Updated!' : 'Set New Password'}
            </h1>
            <p className="text-mist-700 leading-relaxed">
              {success
                ? 'Your password has been successfully updated. You can now sign in with your new password.'
                : 'Please enter your new password. Make it secure but memorable.'
              }
            </p>
          </div>

          {!success ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-forest-900 mb-2">
                  New Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent transition-all"
                  required
                  minLength={6}
                  disabled={loading}
                />
                <p className="text-xs text-mist-600 mt-1">
                  Minimum 6 characters
                </p>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-forest-900 mb-2">
                  Confirm New Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent transition-all"
                  required
                  minLength={6}
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-eucalyptus-600 text-white py-3 rounded-lg hover:bg-eucalyptus-700 transition-all shadow-md hover:shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-lg p-4">
                <p className="text-eucalyptus-900 text-sm leading-relaxed">
                  Redirecting you to the home page...
                </p>
              </div>

              <button
                onClick={() => onNavigate('home')}
                className="w-full bg-eucalyptus-600 text-white py-3 rounded-lg hover:bg-eucalyptus-700 transition-all font-medium"
              >
                Go to Home Now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
