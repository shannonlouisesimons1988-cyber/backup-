import { useState, useEffect } from 'react';
import { User, Lock, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { BackButton } from '../components/BackButton';

interface ProfileSettingsPageProps {
  onNavigate: (page: string) => void;
}

export function ProfileSettingsPage({ onNavigate }: ProfileSettingsPageProps) {
  const { user, profile, updateProfile, updatePassword } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setEmail(profile.email || '');
    }
  }, [profile]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingProfile(true);

    try {
      const updates: { full_name?: string; email?: string } = {};

      if (fullName !== profile?.full_name) {
        updates.full_name = fullName;
      }

      if (email !== profile?.email) {
        updates.email = email;
      }

      if (Object.keys(updates).length === 0) {
        showToast('No changes detected.', 'info');
        setLoadingProfile(false);
        return;
      }

      const { error } = await updateProfile(updates);

      if (error) {
        showToast(
          'We encountered an issue updating your profile. Please try again.',
          'error'
        );
      } else {
        if (updates.email) {
          showToast(
            'Profile updated! A confirmation email has been sent to your new email address.',
            'success'
          );
        } else {
          showToast('Your profile has been updated successfully!', 'success');
        }
      }
    } catch (err) {
      showToast(
        'Something went wrong. Please try again in a moment.',
        'error'
      );
    } finally {
      setLoadingProfile(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match. Please try again.', 'error');
      return;
    }

    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters long.', 'warning');
      return;
    }

    setLoadingPassword(true);

    try {
      const { error } = await updatePassword(newPassword);

      if (error) {
        showToast(
          'We encountered an issue updating your password. Please try again.',
          'error'
        );
      } else {
        showToast('Your password has been updated successfully!', 'success');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      showToast(
        'Something went wrong. Please try again in a moment.',
        'error'
      );
    } finally {
      setLoadingPassword(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sand-50 to-eucalyptus-50 py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-mist-700 mb-4">Please sign in to access your settings.</p>
          <button
            onClick={() => onNavigate('home')}
            className="bg-eucalyptus-600 text-white px-6 py-3 rounded-lg hover:bg-eucalyptus-700 transition-all"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sand-50 to-eucalyptus-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <BackButton onNavigate={() => onNavigate('hub')} />

        <div className="mt-8">
          <h1 className="text-4xl font-serif font-semibold text-forest-900 mb-2">
            Profile Settings
          </h1>
          <p className="text-mist-700 leading-relaxed mb-8">
            Manage your account information and password.
          </p>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-sand-200">
              <div className="flex items-center mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-eucalyptus-100 rounded-full mr-4">
                  <User className="text-eucalyptus-600" size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-serif font-semibold text-forest-900">
                    Profile Information
                  </h2>
                  <p className="text-sm text-mist-600">
                    Update your name and email address
                  </p>
                </div>
              </div>

              <form onSubmit={handleProfileUpdate} className="space-y-5">
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium text-forest-900 mb-2">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent transition-all"
                    required
                    disabled={loadingProfile}
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-forest-900 mb-2">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent transition-all"
                    required
                    disabled={loadingProfile}
                  />
                  <p className="text-xs text-mist-600 mt-1">
                    Changing your email will require verification
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loadingProfile}
                  className="w-full bg-eucalyptus-600 text-white py-3 rounded-lg hover:bg-eucalyptus-700 transition-all shadow-md hover:shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed font-medium flex items-center justify-center"
                >
                  <Save size={18} className="mr-2" />
                  {loadingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-8 border border-sand-200">
              <div className="flex items-center mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-eucalyptus-100 rounded-full mr-4">
                  <Lock className="text-eucalyptus-600" size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-serif font-semibold text-forest-900">
                    Change Password
                  </h2>
                  <p className="text-sm text-mist-600">
                    Update your password to keep your account secure
                  </p>
                </div>
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-5">
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-forest-900 mb-2">
                    New Password
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:ring-2 focus:ring-eucalyptus-500 focus:border-transparent transition-all"
                    required
                    minLength={6}
                    disabled={loadingPassword}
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
                    disabled={loadingPassword}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loadingPassword}
                  className="w-full bg-eucalyptus-600 text-white py-3 rounded-lg hover:bg-eucalyptus-700 transition-all shadow-md hover:shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed font-medium flex items-center justify-center"
                >
                  <Lock size={18} className="mr-2" />
                  {loadingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
