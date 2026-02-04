import { useState } from 'react';
import { Users, Send, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { trackFormSubmission, trackEvent } from '../../lib/analytics';

export function PeerCircleSignupForm() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDay, setPreferredDay] = useState<'Thursday' | 'Friday' | 'Either'>('Either');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    trackEvent('form_started', {
      form_name: 'peer_circle_signup',
      preferred_day: preferredDay,
    });

    try {
      const { error: submitError } = await supabase
        .from('peer_circle_signups')
        .insert({
          user_id: user?.id || null,
          full_name: fullName,
          email: email,
          phone: phone || null,
          preferred_day: preferredDay,
          message: message || null,
          status: 'pending'
        });

      if (submitError) throw submitError;

      trackFormSubmission('peer_circle_signup', true);
      trackEvent('peer_circle_interest_registered', {
        preferred_day: preferredDay,
        has_message: !!message,
      });

      setSubmitted(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setPreferredDay('Either');

      setTimeout(() => setSubmitted(false), 5000);
    } catch (err: any) {
      console.error('Error submitting peer circle signup:', err);
      const errorMessage = err.message || 'Failed to submit. Please try again.';
      setError(errorMessage);
      trackFormSubmission('peer_circle_signup', false, errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-xl p-8 text-center">
        <Check className="w-16 h-16 text-eucalyptus-600 mx-auto mb-4" />
        <h3 className="text-2xl font-serif font-medium text-forest-900 mb-2">
          Thank You!
        </h3>
        <p className="text-mist-700 leading-relaxed">
          Your interest has been registered. We'll be in touch soon to discuss next steps.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-sand-200 p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-eucalyptus-100 w-12 h-12 rounded-full flex items-center justify-center">
          <Users className="text-eucalyptus-700" size={24} />
        </div>
        <div>
          <h3 className="text-2xl font-serif font-medium text-forest-900">
            Join a Peer Circle
          </h3>
          <p className="text-sm text-mist-600">
            Connect with others on a similar journey
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-forest-900 mb-2">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 bg-white"
            placeholder="Your name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-forest-900 mb-2">
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 bg-white"
            placeholder="your.email@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-forest-900 mb-2">
            Phone Number (Optional)
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 bg-white"
            placeholder="+44 7700 900000"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-forest-900 mb-2">
            Preferred Day
          </label>
          <p className="text-sm text-mist-600 mb-3">
            Our circles meet on Thursdays and Fridays. Which day would suit you best?
          </p>
          <div className="grid grid-cols-3 gap-3">
            {(['Thursday', 'Friday', 'Either'] as const).map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setPreferredDay(day)}
                className={`px-4 py-3 rounded-lg border-2 font-medium transition-all ${
                  preferredDay === day
                    ? 'border-eucalyptus-500 bg-eucalyptus-50 text-eucalyptus-700'
                    : 'border-sand-300 bg-white text-mist-700 hover:border-eucalyptus-300'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-forest-900 mb-2">
            Tell Us About Your Journey (Optional)
          </label>
          <p className="text-sm text-mist-600 mb-3">
            What brings you to peer circles? What are you hoping to find or explore?
          </p>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 bg-white"
            placeholder="Share as much or as little as feels comfortable..."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-eucalyptus-600 text-white rounded-lg font-medium hover:bg-eucalyptus-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
        >
          {loading ? (
            <>Processing...</>
          ) : (
            <>
              <Send size={20} />
              Explore the Circle
            </>
          )}
        </button>

        <p className="text-xs text-mist-600 text-center leading-relaxed">
          By submitting this form, you consent to being contacted about peer circle opportunities.
          Your information is kept confidential and will not be shared with third parties.
        </p>
      </form>
    </div>
  );
}
