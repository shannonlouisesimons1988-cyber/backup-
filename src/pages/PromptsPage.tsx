import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Send, Users } from 'lucide-react';
import { BackButton } from '../components/BackButton';

interface PromptsPageProps {
  onNavigate: (page: string) => void;
}

export function PromptsPage({ onNavigate }: PromptsPageProps) {
  const { user, profile } = useAuth();
  const [peerCircleForm, setPeerCircleForm] = useState({
    full_name: profile?.full_name || '',
    email: profile?.email || '',
    phone: '',
    preferred_day: '',
    message: '',
  });
  const [faqForm, setFaqForm] = useState({
    name: profile?.full_name || '',
    email: profile?.email || '',
    question: '',
    category: '',
    is_anonymous: false,
  });
  const [peerCircleSubmitted, setPeerCircleSubmitted] = useState(false);
  const [faqSubmitted, setFaqSubmitted] = useState(false);
  const [isSubmittingPeer, setIsSubmittingPeer] = useState(false);
  const [isSubmittingFaq, setIsSubmittingFaq] = useState(false);

  const handlePeerCircleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingPeer(true);

    try {
      const { error } = await supabase.from('peer_circle_signups').insert({
        user_id: user?.id || null,
        full_name: peerCircleForm.full_name,
        email: peerCircleForm.email,
        phone: peerCircleForm.phone || null,
        preferred_day: peerCircleForm.preferred_day || null,
        message: peerCircleForm.message || null,
        status: 'pending',
      });

      if (error) throw error;

      setPeerCircleSubmitted(true);
      setPeerCircleForm({
        full_name: profile?.full_name || '',
        email: profile?.email || '',
        phone: '',
        preferred_day: '',
        message: '',
      });

      setTimeout(() => setPeerCircleSubmitted(false), 5000);
    } catch (error) {
      console.error('Error submitting peer circle signup:', error);
      alert('Failed to submit. Please try again or contact shannonlouisesimons@gmail.com');
    } finally {
      setIsSubmittingPeer(false);
    }
  };

  const handleFaqSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingFaq(true);

    try {
      const { error } = await supabase.from('faq_submissions').insert({
        user_id: user?.id || null,
        name: faqForm.is_anonymous ? null : faqForm.name,
        email: faqForm.is_anonymous ? null : faqForm.email,
        question: faqForm.question,
        category: faqForm.category || null,
        is_anonymous: faqForm.is_anonymous,
        status: 'pending',
      });

      if (error) throw error;

      setFaqSubmitted(true);
      setFaqForm({
        name: profile?.full_name || '',
        email: profile?.email || '',
        question: '',
        category: '',
        is_anonymous: false,
      });

      setTimeout(() => setFaqSubmitted(false), 5000);
    } catch (error) {
      console.error('Error submitting FAQ:', error);
      alert('Failed to submit. Please try again or contact shannonlouisesimons@gmail.com');
    } finally {
      setIsSubmittingFaq(false);
    }
  };

  return (
    <div className="bg-gradient-to-b from-stone-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Integration
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Evidence-based prompts from four therapeutic frameworks to support every layer of your integration journey.
          </p>
        </div>

        <div className="space-y-8">
          <div className="bg-gradient-to-r from-eucalyptus-50 to-teal-50 rounded-xl shadow-md border border-eucalyptus-200 p-8 mb-8">
            <h2 className="text-3xl font-serif font-medium text-forest-900 mb-6">
              Beyond the Journey: The Art & Science of Integration
            </h2>
            <p className="text-lg text-mist-800 leading-relaxed mb-6">
              Welcome back. If you have recently navigated a psychedelic journey, you've been handed a map to a complex new territory. Integration is the intentional practice of weaving those "pearls of wisdom" into your daily life. It is the bridge between a momentary insight and lifelong transformation.
            </p>

            <div className="bg-white rounded-lg p-6 mb-6">
              <h3 className="text-2xl font-serif font-medium text-forest-900 mb-4">
                Why is Integration Essential for Recovery?
              </h3>
              <p className="text-mist-800 leading-relaxed mb-4">
                Trauma often makes our world feel rigid or "small." During a psychedelic session, the brain enters a state of neuroplasticity—a window of opportunity where we can shift deep-seated patterns. Integration helps:
              </p>
              <ul className="space-y-2 text-mist-800 ml-6">
                <li className="flex items-start">
                  <span className="font-semibold mr-2">•</span>
                  <span><strong>Anchor the Change:</strong> Preventing a "snap-back" into old habits.</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold mr-2">•</span>
                  <span><strong>Regulate the System:</strong> Processing deep emotions safely without feeling "flooded."</span>
                </li>
                <li className="flex items-start">
                  <span className="font-semibold mr-2">•</span>
                  <span><strong>Build Resilience:</strong> Turning abstract visions into practical life tools.</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-lg p-6">
              <h3 className="text-2xl font-serif font-medium text-forest-900 mb-4">
                The Four Domains of Integration
              </h3>
              <p className="text-mist-800 leading-relaxed mb-6">
                To heal the whole person, we utilise four evidence-based lenses:
              </p>

              <div className="space-y-6">
                <div className="border-l-4 border-eucalyptus-500 pl-4">
                  <h4 className="text-xl font-semibold text-forest-900 mb-2">
                    1. The Mind (Cognitive)
                  </h4>
                  <p className="text-mist-800 mb-2"><strong>The Goal:</strong> Re-authoring your story.</p>
                  <p className="text-mist-700 text-sm italic">
                    Example: Identifying a symbolic image from your journey (like a "wall" crumbling) and recognising it as a release of old defensive fears.
                  </p>
                </div>

                <div className="border-l-4 border-teal-500 pl-4">
                  <h4 className="text-xl font-semibold text-forest-900 mb-2">
                    2. The Body (Somatic)
                  </h4>
                  <p className="text-mist-800 mb-2"><strong>The Goal:</strong> Grounding the nervous system.</p>
                  <p className="text-mist-700 text-sm italic">
                    Example: Practising mindful movement or "shaking" exercises to physically discharge stored trauma energy identified during the session.
                  </p>
                </div>

                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="text-xl font-semibold text-forest-900 mb-2">
                    3. The Spirit (Meaning)
                  </h4>
                  <p className="text-mist-800 mb-2"><strong>The Goal:</strong> Reconnecting with Awe.</p>
                  <p className="text-mist-700 text-sm italic">
                    Example: Creating a small ritual or spending time in nature to honour the sense of interconnectedness you experienced.
                  </p>
                </div>

                <div className="border-l-4 border-sand-500 pl-4">
                  <h4 className="text-xl font-semibold text-forest-900 mb-2">
                    4. The Community (Relational)
                  </h4>
                  <p className="text-mist-800 mb-2"><strong>The Goal:</strong> Healing in connection.</p>
                  <p className="text-mist-700 text-sm italic">
                    Example: Sharing insights with a trauma-informed specialist or setting new, healthy boundaries in your personal relationships.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t-4 border-sand-300 pt-8"></div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Why These Prompts Were Created
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Psychedelic experiences are "multidimensional"—they don't just affect your thoughts; they affect your emotions, your sense of identity, your relationships, and your physical body. Because of this, a single journaling style often feels incomplete. These prompts were created using four distinct therapeutic frameworks to ensure you can process every layer of your journey:
            </p>
            <ul className="space-y-2 text-gray-600 mb-4">
              <li><span className="font-semibold">ACT:</span> For long-term behavioural change and living by your values.</li>
              <li><span className="font-semibold">IFS:</span> For understanding the different "parts" of your personality (like your inner critic or inner child) that the medicine may have revealed.</li>
              <li><span className="font-semibold">ACE Model:</span> For accepting difficult moments and connecting deeper with yourself and the world.</li>
              <li><span className="font-semibold">Somatic:</span> For grounding the experience in your physical body rather than just "staying in your head."</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              When to Use Each Section
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Integration is a marathon, not a sprint. You can use this timeline as a guide:
            </p>
            <div className="space-y-3 text-gray-600">
              <div>
                <p className="font-semibold text-gray-900">The First 48–72 Hours (The Afterglow):</p>
                <p>Focus on the Somatic and ACE prompts. This is when your sensory memory is strongest and your heart is most open.</p>
              </div>
              <div>
                <p className="font-semibold text-gray-900">The First 2 Weeks:</p>
                <p>Start exploring the IFS prompts. As your normal "ego" returns, you can begin to look at the different internal voices and parts that surfaced during the session.</p>
              </div>
              <div>
                <p className="font-semibold text-gray-900">1 Month and Beyond:</p>
                <p>Focus on the ACT prompts. These are designed to help you take the big "peak insights" and turn them into concrete life changes and daily habits.</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              How to Use Them Effectively
            </h2>
            <div className="space-y-3 text-gray-600">
              <div>
                <p className="font-semibold text-gray-900">Don't Do It All:</p>
                <p>You have 80 prompts now. Do not try to answer them all. Skim the list and pick the one question that makes you feel a "spark" or even a bit of discomfort—that is usually where the most growth is.</p>
              </div>
              <div>
                <p className="font-semibold text-gray-900">The 10-Minute Rule:</p>
                <p>Set a timer for 10 minutes for a single prompt. Write without lifting your pen or deleting sentences. Let the words flow raw.</p>
              </div>
              <div>
                <p className="font-semibold text-gray-900">Create an "Anchor":</p>
                <p>If you have a specific song from your journey or a scent (like incense or a candle) that you used during the session, use it while you journal. This helps trigger "state-dependent memory" to bring the insights back vividly.</p>
              </div>
              <div>
                <p className="font-semibold text-gray-900">Be Gentle:</p>
                <p>Integration can be emotional. If a prompt feels too heavy, stop and return to it in a few days.</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg shadow-sm border border-blue-200 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Navigation
            </h2>
            <div className="space-y-4">
              <div>
                <button
                  onClick={() => onNavigate('daily-prompts')}
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Daily Prompts →
                </button>
                <p className="text-sm text-gray-600 mt-3">
                  Access our weekly guide with 35 prompts designed for daily reflection and ongoing integration support.
                </p>
              </div>
              <div>
                <button
                  onClick={() => onNavigate('act-reflection')}
                  className="inline-flex items-center px-6 py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition-colors"
                >
                  Psychedelic Integration — ACT-Based Reflection Set →
                </button>
                <p className="text-sm text-gray-600 mt-3">
                  Acceptance and Commitment Therapy techniques for grounding and processing your experience.
                </p>
              </div>
              <div>
                <button
                  onClick={() => onNavigate('ace-reflection')}
                  className="inline-flex items-center px-6 py-3 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  Psychedelic Integration — ACE-Based Reflection Set →
                </button>
                <p className="text-sm text-gray-600 mt-3">
                  A trauma-informed reflection sequence using the Accept, Connect, Embody framework.
                </p>
              </div>
              <div>
                <button
                  onClick={() => onNavigate('somatic-reflection')}
                  className="inline-flex items-center px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
                >
                  Psychedelic Integration — Somatic & Body-Based Reflection Set →
                </button>
                <p className="text-sm text-gray-600 mt-3">
                  A grounding, trauma-informed way to listen to your body after a psychedelic experience.
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-green-700 mb-3">
                Pre-Experience Prompts
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                Use these prompts before your experience to clarify intentions:
              </p>
              <div className="space-y-3">
                <div className="border-l-4 border-green-700 pl-3">
                  <p className="text-sm font-medium text-gray-900">
                    What are you hoping to learn or understand?
                  </p>
                </div>
                <div className="border-l-4 border-green-700 pl-3">
                  <p className="text-sm font-medium text-gray-900">
                    What fears or concerns are you holding?
                  </p>
                </div>
                <div className="border-l-4 border-green-700 pl-3">
                  <p className="text-sm font-medium text-gray-900">
                    What support systems do you have in place?
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-amber-700 mb-3">
                Post-Experience Prompts
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                Use these prompts after your experience to process insights:
              </p>
              <div className="space-y-3">
                <div className="border-l-4 border-amber-700 pl-3">
                  <p className="text-sm font-medium text-gray-900">
                    What stood out most to you during the experience?
                  </p>
                </div>
                <div className="border-l-4 border-amber-700 pl-3">
                  <p className="text-sm font-medium text-gray-900">
                    What insights or realizations emerged?
                  </p>
                </div>
                <div className="border-l-4 border-amber-700 pl-3">
                  <p className="text-sm font-medium text-gray-900">
                    How might you apply these insights in daily life?
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t-4 border-eucalyptus-300 pt-8 mt-12"></div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-md border border-eucalyptus-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Users className="text-eucalyptus-600" size={28} />
                <h3 className="text-2xl font-serif font-medium text-forest-900">
                  Join a Peer Circle
                </h3>
              </div>
              <p className="text-mist-700 mb-6">
                Connect with others navigating their integration journey. Express your interest and we'll reach out with available circle times.
              </p>

              {peerCircleSubmitted ? (
                <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-lg p-6 text-center">
                  <p className="text-eucalyptus-800 font-medium mb-2">Thank you for your interest!</p>
                  <p className="text-eucalyptus-700 text-sm">
                    We'll contact you soon at {peerCircleForm.email} with available times.
                  </p>
                </div>
              ) : (
                <form onSubmit={handlePeerCircleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-forest-900 mb-2">Full Name *</label>
                    <input
                      type="text"
                      value={peerCircleForm.full_name}
                      onChange={(e) => setPeerCircleForm({ ...peerCircleForm, full_name: e.target.value })}
                      required
                      className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-forest-900 mb-2">Email *</label>
                    <input
                      type="email"
                      value={peerCircleForm.email}
                      onChange={(e) => setPeerCircleForm({ ...peerCircleForm, email: e.target.value })}
                      required
                      className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-forest-900 mb-2">Phone (Optional)</label>
                    <input
                      type="tel"
                      value={peerCircleForm.phone}
                      onChange={(e) => setPeerCircleForm({ ...peerCircleForm, phone: e.target.value })}
                      className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-forest-900 mb-2">Preferred Day</label>
                    <select
                      value={peerCircleForm.preferred_day}
                      onChange={(e) => setPeerCircleForm({ ...peerCircleForm, preferred_day: e.target.value })}
                      className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500"
                    >
                      <option value="">No preference</option>
                      <option value="thursday">Thursday</option>
                      <option value="friday">Friday</option>
                      <option value="either">Either day works</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-forest-900 mb-2">Message (Optional)</label>
                    <textarea
                      value={peerCircleForm.message}
                      onChange={(e) => setPeerCircleForm({ ...peerCircleForm, message: e.target.value })}
                      rows={3}
                      placeholder="Share anything you'd like us to know..."
                      className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingPeer}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-eucalyptus-600 text-white rounded-lg hover:bg-eucalyptus-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Users size={18} />
                    {isSubmittingPeer ? 'Submitting...' : 'Express Interest'}
                  </button>
                </form>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-md border border-blue-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Send className="text-blue-600" size={28} />
                <h3 className="text-2xl font-serif font-medium text-forest-900">
                  Ask a Question
                </h3>
              </div>
              <p className="text-mist-700 mb-6">
                Have a question about integration, peer circles, or our services? Submit it here and we'll respond directly or add it to our FAQ.
              </p>

              {faqSubmitted ? (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                  <p className="text-blue-800 font-medium mb-2">Question received!</p>
                  <p className="text-blue-700 text-sm">
                    We'll review your question and respond soon.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleFaqSubmit} className="space-y-4">
                  <div className="flex items-center gap-3 bg-sand-50 p-4 rounded-lg">
                    <input
                      type="checkbox"
                      id="faq-anonymous"
                      checked={faqForm.is_anonymous}
                      onChange={(e) => setFaqForm({ ...faqForm, is_anonymous: e.target.checked })}
                      className="w-4 h-4 text-eucalyptus-600 rounded focus:ring-eucalyptus-500"
                    />
                    <label htmlFor="faq-anonymous" className="text-sm text-forest-900">
                      Submit anonymously
                    </label>
                  </div>

                  {!faqForm.is_anonymous && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-forest-900 mb-2">Name</label>
                        <input
                          type="text"
                          value={faqForm.name}
                          onChange={(e) => setFaqForm({ ...faqForm, name: e.target.value })}
                          required
                          className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-forest-900 mb-2">Email</label>
                        <input
                          type="email"
                          value={faqForm.email}
                          onChange={(e) => setFaqForm({ ...faqForm, email: e.target.value })}
                          required
                          className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-forest-900 mb-2">Category</label>
                    <select
                      value={faqForm.category}
                      onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })}
                      className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select a category</option>
                      <option value="integration">Integration Support</option>
                      <option value="peer_circles">Peer Circles</option>
                      <option value="one_on_one">1:1 Sessions</option>
                      <option value="technical">Technical/Website</option>
                      <option value="billing">Billing/Membership</option>
                      <option value="general">General Question</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-forest-900 mb-2">Your Question *</label>
                    <textarea
                      value={faqForm.question}
                      onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                      required
                      rows={5}
                      placeholder="What would you like to know?"
                      className="w-full px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingFaq}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send size={18} />
                    {isSubmittingFaq ? 'Submitting...' : 'Submit Question'}
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-6 text-center">
            <p className="text-sm text-blue-900">
              All submissions send a notification to our admin team at{' '}
              <a href="mailto:shannonlouisesimons@gmail.com" className="underline font-medium">
                shannonlouisesimons@gmail.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
