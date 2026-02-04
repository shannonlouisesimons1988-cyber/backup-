import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { trackEvent, trackConversion } from '../../lib/analytics';
import { checkAndRecordRateLimit, RATE_LIMIT_CONFIGS, rateLimiter } from '../../lib/rateLimit';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
  onSuccess?: () => void;
  onNavigate?: (page: string) => void;
}

export function AuthModal({ isOpen, onClose, initialMode = 'login', onSuccess, onNavigate }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setEmail('');
      setPassword('');
      setFullName('');
    } else {
      if (mode === 'register' && (email || password || fullName) && !loading) {
        trackEvent('registration_abandoned', {
          had_email: !!email,
          had_password: !!password,
          had_full_name: !!fullName,
        });
      } else if (mode === 'login' && (email || password) && !loading) {
        trackEvent('login_abandoned', {
          had_email: !!email,
          had_password: !!password,
        });
      }
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Front-end validation BEFORE API call
    if (!email || !email.trim()) {
      setError('Email is required.');
      setLoading(false);
      return;
    }

    if (!password) {
      setError('Password is required.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      setLoading(false);
      return;
    }

    if (mode === 'register' && (!fullName || !fullName.trim())) {
      setError('Full name is required.');
      setLoading(false);
      return;
    }

    // Check rate limiting for login
    if (mode === 'login') {
      const rateLimitCheck = checkAndRecordRateLimit('login', RATE_LIMIT_CONFIGS.LOGIN);
      if (!rateLimitCheck.success) {
        setError(rateLimitCheck.message);
        setLoading(false);
        return;
      }
    }

    if (mode === 'register') {
      trackEvent('registration_started', {
        has_full_name: !!fullName,
      });
    } else {
      trackEvent('login_started');
    }

    try {
      if (mode === 'login') {
        const { error } = await signIn(email.trim(), password);
        if (error) throw error;

        // Clear rate limit on successful login
        rateLimiter.clearLimit('login');

        trackEvent('login_completed');
        onClose();
        if (onSuccess) onSuccess();
      } else {
        const { error } = await signUp(email.trim(), password, fullName.trim());
        if (error) throw error;
        trackConversion('registration_completed');
        trackEvent('registration_completed', {
          has_full_name: !!fullName,
        });
        onClose();
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      // Log the actual error for debugging
      console.error('Auth error:', err);

      let errorMessage = err instanceof Error ? err.message : 'An error occurred';
      const lowerError = errorMessage.toLowerCase();

      if (mode === 'login') {
        // Better error handling for login
        if (lowerError.includes('invalid login credentials') ||
            lowerError.includes('invalid credentials')) {
          errorMessage = "We couldn't find an account with that email. Would you like to sign up?";
        } else if (lowerError.includes('email not confirmed')) {
          errorMessage = "Please check your email to confirm your account before signing in.";
        }
      } else {
        // Better error handling for registration - map specific errors correctly
        if (lowerError.includes('user already registered') ||
            lowerError.includes('email address already') ||
            lowerError.includes('duplicate')) {
          errorMessage = "An account with this email already exists. Please sign in instead.";
        } else if (lowerError.includes('invalid email') ||
                   lowerError.includes('email format')) {
          errorMessage = "Please enter a valid email address.";
        } else if (lowerError.includes('password should be at least') ||
                   lowerError.includes('password is too short') ||
                   lowerError.includes('weak password')) {
          errorMessage = "Password must be at least 6 characters long.";
        } else if (lowerError.includes('password')) {
          // Only catch other specific password-related errors, not generic ones
          errorMessage = "Please check your password and try again.";
        }
      }

      setError(errorMessage);
      if (mode === 'register') {
        trackEvent('registration_failed', {
          error: errorMessage,
        });
      } else {
        trackEvent('login_failed', {
          error: errorMessage,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X size={24} />
        </button>

        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {mode === 'login' ? 'Welcome Back' : 'Create Account'}
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              {mode === 'login' && onNavigate && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('forgot-password');
                  }}
                  className="text-sm text-eucalyptus-600 hover:text-eucalyptus-700 font-medium"
                >
                  Forgot Password?
                </button>
              )}
            </div>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-700 text-white py-2 rounded-md hover:bg-green-800 transition-colors disabled:bg-gray-400"
          >
            {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 text-center text-sm">
          {mode === 'login' ? (
            <p className="text-gray-600">
              Don't have an account?{' '}
              <button
                onClick={() => setMode('register')}
                className="text-green-700 hover:text-green-800 font-medium"
              >
                Sign up
              </button>
            </p>
          ) : (
            <p className="text-gray-600">
              Already have an account?{' '}
              <button
                onClick={() => setMode('login')}
                className="text-green-700 hover:text-green-800 font-medium"
              >
                Sign in
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
