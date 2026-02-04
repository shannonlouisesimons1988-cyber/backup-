import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BackButton } from '../components/BackButton';
import { Lock, Mail, AlertCircle } from 'lucide-react';

interface PartnershipLoginPageProps {
  onNavigate: (page: string) => void;
}

export function PartnershipLoginPage({ onNavigate }: PartnershipLoginPageProps) {
  const { signIn, profile, user, loading: authLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && user && profile) {
      if (profile.role === 'facilitator') {
        onNavigate('facilitator-dashboard');
      } else if (profile.role === 'clinic') {
        onNavigate('clinic-dashboard');
      } else if (profile.role === 'admin') {
        onNavigate('admin-dashboard');
      } else {
        setError('Access denied. This portal is only for facilitators and clinic partners.');
      }
    }
  }, [user, profile, authLoading, onNavigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: signInError } = await signIn(email, password);

    if (signInError) {
      setError(signInError.message || 'Invalid email or password');
      setLoading(false);
      return;
    }

    setLoading(false);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sand-50 via-white to-eucalyptus-50 flex items-center justify-center">
        <div className="text-center text-mist-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sand-50 via-white to-eucalyptus-50">
      <div className="container mx-auto px-4 py-12">
        <BackButton onNavigate={onNavigate} />

        <div className="max-w-md mx-auto mt-12">
          <div className="bg-white rounded-2xl shadow-xl border-2 border-forest-900/10 p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-eucalyptus-100 rounded-full mb-4">
                <Lock className="w-8 h-8 text-eucalyptus-600" />
              </div>
              <h1 className="text-3xl font-serif font-bold text-forest-900 mb-2">
                Partnership Portal
              </h1>
              <p className="text-mist-600">
                Sign in to access your dashboard
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-forest-900 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-mist-400" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border-2 border-forest-900/20 rounded-lg focus:ring-2 focus:ring-eucalyptus-500 focus:border-eucalyptus-500 transition-colors"
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-forest-900 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-mist-400" />
                  </div>
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border-2 border-forest-900/20 rounded-lg focus:ring-2 focus:ring-eucalyptus-500 focus:border-eucalyptus-500 transition-colors"
                    placeholder="Enter your password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-eucalyptus-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-eucalyptus-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-sand-200">
              <p className="text-center text-sm text-mist-600">
                Need access? Contact your administrator
              </p>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-mist-600">
              This portal is exclusively for facilitators and clinic partners.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
