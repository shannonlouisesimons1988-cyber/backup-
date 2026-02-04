import { useState } from 'react';
import { HelpCircle, Send, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { trackFormSubmission, trackEvent } from '../../lib/analytics';
import { checkAndRecordRateLimit, RATE_LIMIT_CONFIGS } from '../../lib/rateLimit';

export function FAQSubmissionForm() {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState('General');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const categories = [
    'General',
    'Peer Circles',
    'Integration Sessions',
    'Membership & Pricing',
    'Facilitators',
    'Resources',
    'Safety & Privacy'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Check rate limiting
    const rateLimitCheck = checkAndRecordRateLimit('faq_form', RATE_LIMIT_CONFIGS.PUBLIC_FORM);
    if (!rateLimitCheck.success) {
      setError(rateLimitCheck.message);
      setLoading(false);
      return;
    }

    trackEvent('form_started', {
      form_name: 'faq_submission',
      category: category,
      is_anonymous: isAnonymous,
    });

    try {
      const { error: submitError } = await supabase
        .from('faq_submissions')
        .insert({
          user_id: user?.id || null,
          name: isAnonymous ? null : name || null,
          email: isAnonymous ? null : email || null,
          question: question,
          category: category,
          is_anonymous: isAnonymous,
          status: 'pending'
        });

      if (submitError) throw submitError;

      trackFormSubmission('faq_submission', true);
      trackEvent('faq_question_submitted', {
        category: category,
        is_anonymous: isAnonymous,
      });

      setSubmitted(true);
      setName('');
      setEmail('');
      setQuestion('');
      setCategory('General');
      setIsAnonymous(false);

      setTimeout(() => setSubmitted(false), 5000);
    } catch (err: any) {
      console.error('Error submitting FAQ:', err);
      const errorMessage = err.message || 'Failed to submit. Please try again.';
      setError(errorMessage);
      trackFormSubmission('faq_submission', false, errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-xl p-8 text-center">
        <Check className="w-16 h-16 text-eucalyptus-600 mx-auto mb-4" />
        <h3 className="text-2xl font-serif font-medium text-forest-900 mb-2">
          Question Received!
        </h3>
        <p className="text-mist-700 leading-relaxed">
          Thank you for your question. We'll review it and may add it to our FAQ section with a thoughtful response.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-sand-200 p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-amber-100 w-12 h-12 rounded-full flex items-center justify-center">
          <HelpCircle className="text-amber-700" size={24} />
        </div>
        <div>
          <h3 className="text-2xl font-serif font-medium text-forest-900">
            Ask a Question
          </h3>
          <p className="text-sm text-mist-600">
            Your question helps us build a better FAQ
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="mt-1 w-4 h-4 rounded border-slate-300 text-eucalyptus-600 focus:ring-eucalyptus-500"
            />
            <div className="flex-1">
              <span className="font-medium text-forest-900">Submit Anonymously</span>
              <p className="text-sm text-mist-600 mt-1">
                Your question will be reviewed without identifying information attached.
              </p>
            </div>
          </label>
        </div>

        {!isAnonymous && (
          <>
            <div>
              <label className="block text-sm font-medium text-forest-900 mb-2">
                Your Name (Optional)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 bg-white"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-forest-900 mb-2">
                Email Address (Optional)
              </label>
              <p className="text-sm text-mist-600 mb-2">
                Provide your email if you'd like a direct response
              </p>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 bg-white"
                placeholder="your.email@example.com"
              />
            </div>
          </>
        )}

        <div>
          <label className="block text-sm font-medium text-forest-900 mb-2">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 bg-white"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-forest-900 mb-2">
            Your Question <span className="text-red-500">*</span>
          </label>
          <p className="text-sm text-mist-600 mb-3">
            What would you like to know about MindAtlas?
          </p>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
            rows={5}
            className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 bg-white"
            placeholder="Type your question here..."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-amber-600 text-white rounded-lg font-medium hover:bg-amber-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
        >
          {loading ? (
            <>Sending...</>
          ) : (
            <>
              <Send size={20} />
              Send My Question
            </>
          )}
        </button>

        <p className="text-xs text-mist-600 text-center leading-relaxed">
          Questions may be selected for our public FAQ section. Personal information will never be published without your consent.
        </p>
      </form>
    </div>
  );
}
