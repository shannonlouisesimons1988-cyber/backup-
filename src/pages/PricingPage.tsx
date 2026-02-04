import { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { redirectToCheckout } from '../lib/stripe';
import { AuthModal } from '../components/auth/AuthModal';
import { BackButton } from '../components/BackButton';
import { trackEvent, trackConversion } from '../lib/analytics';
import { supabase } from '../lib/supabase';

interface PricingPageProps {
  onNavigate: (page: string) => void;
}

export function PricingPage({ onNavigate }: PricingPageProps) {
  const { user, profile } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const type = urlParams.get('type');
    const item = urlParams.get('item');

    if (success === 'true') {
      if (type === 'subscription') {
        trackConversion('subscription_completed', {
          currency: 'USD',
        });
        trackEvent('payment_success', {
          payment_type: 'subscription',
        });
      } else if (type === 'purchase') {
        trackConversion('purchase_completed', {
          item_type: item || 'unknown',
          currency: 'USD',
        });
        trackEvent('payment_success', {
          payment_type: 'purchase',
          item_type: item,
        });
      }

      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleSubscription = async (planType: 'weekly_membership' | 'program_15week') => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    trackEvent('subscribe_button_clicked', {
      plan_type: planType,
    });

    setLoading(planType);
    try {
      trackEvent('checkout_initiated', {
        checkout_type: 'subscription',
        plan_type: planType,
      });

      await redirectToCheckout({
        type: 'subscription',
        email: user.email || '',
        metadata: { planType },
        successUrl: `${window.location.origin}/pricing?success=true&type=subscription`,
        cancelUrl: `${window.location.origin}/pricing`,
      });

      trackEvent('checkout_redirected', {
        checkout_type: 'subscription',
        plan_type: planType,
      });
    } catch (error) {
      trackEvent('checkout_failed', {
        checkout_type: 'subscription',
        plan_type: planType,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      alert('Failed to start checkout. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const handlePurchase = async (purchaseType: 'peer_group' | 'one_on_one', amount: number, description: string) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    trackEvent('purchase_button_clicked', {
      purchase_type: purchaseType,
      amount,
    });

    setLoading(purchaseType);
    try {
      trackEvent('checkout_initiated', {
        checkout_type: 'purchase',
        purchase_type: purchaseType,
        amount,
      });

      await redirectToCheckout({
        type: 'purchase',
        email: user.email || '',
        metadata: {
          purchaseType,
          amount,
          description,
        },
        successUrl: `${window.location.origin}/pricing?success=true&type=purchase&item=${purchaseType}`,
        cancelUrl: `${window.location.origin}/pricing`,
      });

      trackEvent('checkout_redirected', {
        checkout_type: 'purchase',
        purchase_type: purchaseType,
        amount,
      });
    } catch (error) {
      trackEvent('checkout_failed', {
        checkout_type: 'purchase',
        purchase_type: purchaseType,
        amount,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      alert('Failed to start checkout. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const handleViewPeerGroups = async () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('peer_circle_credits')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data?.peer_circle_credits && data.peer_circle_credits > 0) {
        onNavigate('circles');
      } else {
        onNavigate('peer-circles-info');
      }
    } catch (error) {
      console.error('Error checking peer circle credits:', error);
      onNavigate('peer-circles-info');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BackButton onNavigate={onNavigate} />
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
            Pricing
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Choose the option that works best for your integration journey
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16">
          <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8 hover:shadow-xl transition-shadow">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-slate-800 mb-2">
                Free Resources
              </h3>
              <div className="text-4xl font-bold text-teal-600 mb-2">
                $0
              </div>
              <p className="text-slate-600">Always free</p>
            </div>

            <ul className="space-y-3 mb-8">
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm">All educational information</span>
              </li>
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm">Self-guided resources</span>
              </li>
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm">Integration guides</span>
              </li>
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm">Downloadable materials</span>
              </li>
            </ul>

            <button
              onClick={() => onNavigate('education')}
              className="w-full bg-teal-500 text-white py-3 rounded-md hover:bg-teal-600 transition-colors font-semibold"
            >
              Explore Free Resources
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8 hover:shadow-xl transition-shadow">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-slate-800 mb-2">
                Weekly Membership
              </h3>
              <div className="text-4xl font-bold text-teal-600 mb-2">
                $19 AUD<span className="text-sm text-slate-600">/wk</span>
              </div>
              <p className="text-slate-600 text-sm">Inc. GST</p>
            </div>

            <ul className="space-y-3 mb-8">
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm">All interactive tools</span>
              </li>
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm">Daily Check-In</span>
              </li>
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm">Modality Matcher</span>
              </li>
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm">Core Belief Finder</span>
              </li>
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm">Message Facilitator (48hr reply)</span>
              </li>
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm font-semibold">10% off Peer Groups</span>
              </li>
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm font-semibold">10% off 1:1 Sessions</span>
              </li>
            </ul>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-6">
              <p className="text-xs text-amber-900 text-center font-medium">
                This is not a crisis service.
              </p>
            </div>

            <button
              onClick={() => handleSubscription('weekly_membership')}
              disabled={loading === 'weekly_membership'}
              className="w-full bg-teal-500 text-white py-3 rounded-md hover:bg-teal-600 transition-colors font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading === 'weekly_membership' ? 'Loading...' : 'Subscribe'}
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-xl border-2 border-teal-500 p-8 relative hover:shadow-2xl transition-shadow">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <span className="bg-teal-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                Best Value
              </span>
            </div>

            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-slate-800 mb-2">
                15-Week Program
              </h3>
              <div className="text-4xl font-bold text-teal-600 mb-2">
                $17 AUD<span className="text-sm text-slate-600">/wk</span>
              </div>
              <p className="text-slate-600 text-sm">Inc. GST</p>
              <p className="text-xs text-slate-500 mt-1">15 weeks total</p>
            </div>

            <ul className="space-y-3 mb-8">
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm font-semibold">Full membership access</span>
              </li>
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm">All interactive tools</span>
              </li>
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm font-semibold">3 Peer Group sessions</span>
              </li>
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm font-semibold">3 One-on-One sessions</span>
              </li>
              <li className="flex items-start">
                <Check className="text-teal-600 mr-2 flex-shrink-0 mt-1" size={18} />
                <span className="text-slate-700 text-sm">Message Facilitator support</span>
              </li>
            </ul>

            <div className="bg-teal-50 border border-teal-200 rounded-lg p-3 mb-6">
              <p className="text-xs text-teal-900 text-center font-medium">
                Equivalent value: $56 AUD per week
              </p>
            </div>

            <button
              onClick={() => handleSubscription('program_15week')}
              disabled={loading === 'program_15week'}
              className="w-full bg-teal-600 text-white py-3 rounded-md hover:bg-teal-700 transition-colors font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading === 'program_15week' ? 'Loading...' : 'Start Program'}
            </button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto mb-16">
          <div className="bg-gradient-to-br from-sky-50 to-teal-50 rounded-lg shadow-md border border-teal-200 p-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-4 text-center">
              Book Individual Sessions
            </h2>
            <p className="text-slate-700 text-center mb-6">
              Purchase sessions individually without a membership
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <div className="text-center mb-4">
                  <div className="text-3xl font-bold text-teal-600 mb-1">$35 AUD</div>
                  <p className="text-slate-600 text-sm">Inc. GST</p>
                  <p className="text-slate-600 text-xs mt-1">Sessions run for 60–80 minutes.</p>
                </div>
                <ul className="space-y-2 text-sm mb-6">
                  <li className="flex items-start">
                    <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                    <span className="text-slate-700">Facilitated peer group</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                    <span className="text-slate-700">No sign-up required</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                    <span className="text-slate-700">Peer groups are a minimum of 5 participants and a maximum of 12 participants.</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                    <span className="text-slate-700">Refund or transfer available</span>
                  </li>
                </ul>
                <button
                  onClick={handleViewPeerGroups}
                  className="w-full bg-teal-500 text-white py-2.5 rounded-md hover:bg-teal-600 transition-colors font-medium"
                >
                  View Peer Groups
                </button>
              </div>
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <div className="text-center mb-4">
                  <div className="text-3xl font-bold text-teal-600 mb-1">$165 AUD</div>
                  <p className="text-slate-600 text-sm">Inc. GST</p>
                  <p className="text-slate-600 text-xs mt-1">Per 50-minute session</p>
                </div>
                <ul className="space-y-2 text-sm mb-6">
                  <li className="flex items-start">
                    <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                    <span className="text-slate-700">Private integration support</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                    <span className="text-slate-700">Tailored to your journey</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                    <span className="text-slate-700">Trauma-informed facilitation</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                    <span className="text-slate-700">24-hour cancellation policy</span>
                  </li>
                </ul>
                <button
                  onClick={() => handlePurchase('one_on_one', 16500, 'One-on-One Integration Session')}
                  disabled={loading === 'one_on_one'}
                  className="w-full bg-teal-500 text-white py-2.5 rounded-md hover:bg-teal-600 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {loading === 'one_on_one' ? 'Loading...' : 'Book Session'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 max-w-4xl mx-auto bg-white rounded-lg shadow-md border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-4 text-center">
            Frequently Asked Questions
          </h2>

          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-slate-800 mb-2">
                Do I need to pay for basic resources?
              </h3>
              <p className="text-slate-600">
                No. All educational materials, journal prompts, and integration guides are completely free and always will be. We believe everyone should have access to quality integration support.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-800 mb-2">
                What's included in the Weekly Membership?
              </h3>
              <p className="text-slate-600">
                The Weekly Membership ($19/wk AUD inc. GST) gives you access to all interactive tools including Daily Check-In, Preparation and Integration Prompts, Modality Matcher, Core Belief Finder, and Message Facilitator with 48-hour reply time. You also receive 10% off Peer Groups and One-on-One Sessions. The Message Facilitator is not a crisis service.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-800 mb-2">
                What makes the 15-Week Program the best value?
              </h3>
              <p className="text-slate-600">
                The 15-Week Program ($17/wk AUD inc. GST) includes full membership access plus 3 Peer Group sessions and 3 One-on-One Integration Sessions over 15 weeks. This is equivalent to $56 per week if purchased separately, saving you significant cost while providing comprehensive support for your integration journey.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-800 mb-2">
                Can I book sessions without a membership?
              </h3>
              <p className="text-slate-600">
                Yes. You can book Peer Groups at $35 AUD (sessions run for 60–80 minutes) or One-on-One Integration Sessions at $165 AUD (50 minutes) without a membership. However, the Weekly Membership offers 10% off these sessions, and the 15-Week Program includes them for greater value.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-800 mb-2">
                How do Peer Groups work?
              </h3>
              <p className="text-slate-600">
                Peer Groups are facilitated sessions that provide community support and shared learning. Sessions run for 60–80 minutes. Peer groups are a minimum of 5 participants and a maximum of 12 participants.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-800 mb-2">
                Are sessions available online?
              </h3>
              <p className="text-slate-600">
                Yes. All Peer Circles and 1:1 Integration Sessions are conducted via secure video conferencing, making them accessible from anywhere.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-800 mb-2">
                Can I cancel my membership?
              </h3>
              <p className="text-slate-600">
                Yes. All memberships can be cancelled any time and will remain active until the end of your current billing period. No refunds for partial weeks or months.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-800 mb-2">
                What payment methods do you accept?
              </h3>
              <p className="text-slate-600">
                We accept all major credit cards and debit cards. Payment is processed securely at the time of booking.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-800 mb-2">
                Can I get a refund if I need to cancel a session?
              </h3>
              <p className="text-slate-600">
                We understand plans change. Cancellations made 24 hours or more before a scheduled session receive a full refund. Please see our cancellation policy for full details.
              </p>
            </div>
          </div>
        </div>
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </div>
  );
}
