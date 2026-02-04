import { useState, useEffect } from 'react';
import { Lock, X, Check, Tag, AlertCircle, Zap, TrendingUp, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { trackEvent, trackConversion } from '../lib/analytics';
import { redirectToCheckout } from '../lib/stripe';

interface ChallengePaywallOverlayProps {
  challengeId: string;
  title: string;
  description: string;
  price: number;
  onClose: () => void;
  onSuccess: () => void;
  onNavigate?: (page: string) => void;
}

export function ChallengePaywallOverlay({
  challengeId,
  title,
  description,
  price,
  onClose,
  onSuccess,
  onNavigate
}: ChallengePaywallOverlayProps) {
  const { user } = useAuth();
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [promoError, setPromoError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [selectedTab, setSelectedTab] = useState<'membership' | 'standalone'>('membership');
  const [loadingSubscription, setLoadingSubscription] = useState<string | null>(null);

  const finalPrice = price - (price * discount / 100);

  useEffect(() => {
    trackEvent('paywall_viewed', {
      challenge_id: challengeId,
      challenge_title: title,
      price: price,
      is_logged_in: !!user,
    });
  }, []);

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;

    setPromoError('');
    try {
      const { data, error } = await supabase
        .from('challenge_promo_codes')
        .select('*')
        .eq('code', promoCode.trim().toUpperCase())
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        setPromoError('Invalid promo code');
        return;
      }

      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        setPromoError('Promo code has expired');
        return;
      }

      if (data.max_uses && data.current_uses >= data.max_uses) {
        setPromoError('Promo code has reached maximum uses');
        return;
      }

      setDiscount(data.discount_percentage);
      setPromoApplied(true);
      setPromoError('');
    } catch (err: any) {
      console.error('Error applying promo code:', err);
      setPromoError('Failed to apply promo code');
    }
  };

  const handleSubscription = async (planType: 'weekly_membership' | 'program_15week') => {
    if (!user) return;

    trackEvent('challenge_paywall_subscription_clicked', {
      plan_type: planType,
      challenge_id: challengeId,
    });

    setLoadingSubscription(planType);
    try {
      await redirectToCheckout({
        type: 'subscription',
        email: user.email || '',
        metadata: { planType, source: 'challenge_paywall', challengeId },
        successUrl: `${window.location.origin}${window.location.pathname}?success=true`,
        cancelUrl: `${window.location.origin}${window.location.pathname}`,
      });
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to start checkout. Please try again.');
    } finally {
      setLoadingSubscription(null);
    }
  };

  const handleSimulatePayment = async () => {
    if (!user) {
      setError('You must be signed in to unlock challenges');
      trackEvent('unlock_failed', {
        challenge_id: challengeId,
        reason: 'not_logged_in',
      });
      return;
    }

    trackEvent('unlock_clicked', {
      challenge_id: challengeId,
      challenge_title: title,
      price: finalPrice,
      promo_applied: promoApplied,
      discount: discount,
    });

    setProcessing(true);
    setError('');

    try {
      const { error: rpcError } = await supabase.rpc('create_challenge_access', {
        p_user_id: user.id,
        p_challenge_id: challengeId,
        p_payment_amount: finalPrice,
        p_promo_code: promoApplied ? promoCode.trim().toUpperCase() : null,
        p_discount_applied: promoApplied ? discount : 0
      });

      if (rpcError) throw rpcError;

      trackConversion('challenge_unlocked', {
        value: finalPrice,
        currency: 'USD',
        challenge_id: challengeId,
        challenge_title: title,
        promo_applied: promoApplied,
      });

      trackEvent('unlock_success', {
        challenge_id: challengeId,
        challenge_title: title,
        price: finalPrice,
        promo_applied: promoApplied,
      });

      onSuccess();
    } catch (err: any) {
      console.error('Error creating access:', err);
      const errorMessage = err.message || 'Failed to unlock challenge. Please try again.';
      setError(errorMessage);
      trackEvent('unlock_failed', {
        challenge_id: challengeId,
        reason: 'technical_error',
        error: errorMessage,
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="relative bg-gradient-to-br from-eucalyptus-100 to-teal-100 p-8 rounded-t-2xl">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/50 rounded-full transition-colors"
          >
            <X size={20} className="text-forest-900" />
          </button>

          <div className="flex items-center gap-3 mb-3">
            <div className="bg-amber-500 w-12 h-12 rounded-full flex items-center justify-center">
              <Lock className="text-white" size={24} />
            </div>
            <h2 className="text-2xl font-serif font-medium text-forest-900">
              Unlock Challenge
            </h2>
          </div>
          <p className="text-mist-800 text-sm">
            Get 50 days of unlimited access
          </p>
        </div>

        <div className="p-8">
          <div className="flex gap-2 mb-6 border-b border-gray-200">
            <button
              onClick={() => setSelectedTab('membership')}
              className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                selectedTab === 'membership'
                  ? 'border-b-2 border-teal-600 text-teal-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Membership Plans
            </button>
            <button
              onClick={() => setSelectedTab('standalone')}
              className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                selectedTab === 'standalone'
                  ? 'border-b-2 border-teal-600 text-teal-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              One-Time Purchase
            </button>
          </div>

          {selectedTab === 'membership' ? (
            <>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-forest-900 mb-2">
                  Get full access with a membership
                </h3>
                <p className="text-sm text-mist-700">
                  Unlock all challenges plus interactive tools and facilitator support
                </p>
              </div>

              <div className="grid gap-4 mb-6">
                <div className="bg-white rounded-lg shadow-md border border-gray-200 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-lg font-bold text-slate-800">
                      Weekly Membership
                    </h4>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-teal-600">
                        $19<span className="text-sm text-slate-600">/wk</span>
                      </div>
                      <p className="text-xs text-slate-600">AUD, Inc. GST</p>
                    </div>
                  </div>
                  <ul className="space-y-2 mb-4">
                    <li className="flex items-start">
                      <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                      <span className="text-slate-700 text-sm">All challenges included</span>
                    </li>
                    <li className="flex items-start">
                      <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                      <span className="text-slate-700 text-sm">All interactive tools</span>
                    </li>
                    <li className="flex items-start">
                      <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                      <span className="text-slate-700 text-sm">Message facilitator support</span>
                    </li>
                  </ul>
                  <button
                    onClick={() => handleSubscription('weekly_membership')}
                    disabled={loadingSubscription === 'weekly_membership'}
                    className="w-full bg-teal-500 text-white py-3 rounded-lg hover:bg-teal-600 transition-colors font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {loadingSubscription === 'weekly_membership' ? 'Loading...' : 'Subscribe'}
                  </button>
                </div>

                <div className="bg-white rounded-lg shadow-lg border-2 border-teal-500 p-5 relative">
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-teal-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                      Best Value
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-lg font-bold text-slate-800">
                      15-Week Program
                    </h4>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-teal-600">
                        $17<span className="text-sm text-slate-600">/wk</span>
                      </div>
                      <p className="text-xs text-slate-600">AUD, Inc. GST</p>
                    </div>
                  </div>
                  <ul className="space-y-2 mb-4">
                    <li className="flex items-start">
                      <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                      <span className="text-slate-700 text-sm font-semibold">Full membership access</span>
                    </li>
                    <li className="flex items-start">
                      <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                      <span className="text-slate-700 text-sm font-semibold">3 Peer Group sessions</span>
                    </li>
                    <li className="flex items-start">
                      <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                      <span className="text-slate-700 text-sm font-semibold">3 One-on-One sessions</span>
                    </li>
                  </ul>
                  <button
                    onClick={() => handleSubscription('program_15week')}
                    disabled={loadingSubscription === 'program_15week'}
                    className="w-full bg-teal-600 text-white py-3 rounded-lg hover:bg-teal-700 transition-colors font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {loadingSubscription === 'program_15week' ? 'Loading...' : 'Start Program'}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-400 rounded-xl p-4 mb-6 shadow-sm">
                <div className="flex items-center gap-2 mb-1">
                  <Zap className="text-amber-600" size={20} />
                  <span className="font-semibold text-amber-900">Limited Time Offer</span>
                </div>
                <p className="text-sm text-amber-800">
                  Use code <strong className="font-bold">MINDATLAS10</strong> for 10% off (valid until 1st June 2026)
                </p>
              </div>

          <div className="mb-6">
            <h3 className="text-xl font-serif font-medium text-forest-900 mb-2">
              {title}
            </h3>
            <p className="text-mist-700 leading-relaxed">
              {description}
            </p>
          </div>

          <div className="bg-eucalyptus-50 border border-eucalyptus-200 rounded-xl p-5 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Check className="text-eucalyptus-700" size={18} />
              <span className="text-base font-semibold text-forest-900">What You Get:</span>
            </div>
            <ul className="space-y-3 text-mist-700">
              <li className="flex items-start gap-3">
                <Calendar className="text-eucalyptus-600 flex-shrink-0 mt-0.5" size={18} />
                <span><strong className="text-forest-900">50-day access</strong> — unlock the challenge for nearly two months</span>
              </li>
              <li className="flex items-start gap-3">
                <Zap className="text-eucalyptus-600 flex-shrink-0 mt-0.5" size={18} />
                <span><strong className="text-forest-900">Evidence-based prompts</strong> — grounded in ACT, IFS, and somatic practices</span>
              </li>
              <li className="flex items-start gap-3">
                <TrendingUp className="text-eucalyptus-600 flex-shrink-0 mt-0.5" size={18} />
                <span><strong className="text-forest-900">Nervous system tracking</strong> — monitor your progress and patterns</span>
              </li>
            </ul>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-start gap-2">
              <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <div className="border-t border-sand-200 pt-6 mb-6">
            <label className="block text-sm font-medium text-forest-900 mb-3">
              <Tag size={16} className="inline mr-2" />
              Have a promo code?
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => {
                  setPromoCode(e.target.value.toUpperCase());
                  setPromoApplied(false);
                  setPromoError('');
                }}
                disabled={promoApplied}
                placeholder="Enter code"
                className="flex-1 px-4 py-3 border border-sand-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-eucalyptus-500 disabled:bg-slate-100 disabled:cursor-not-allowed uppercase"
              />
              {!promoApplied ? (
                <button
                  onClick={handleApplyPromo}
                  disabled={!promoCode.trim()}
                  className="px-6 py-3 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Apply
                </button>
              ) : (
                <button
                  onClick={() => {
                    setPromoApplied(false);
                    setDiscount(0);
                    setPromoCode('');
                  }}
                  className="px-6 py-3 bg-eucalyptus-100 text-eucalyptus-700 rounded-lg font-medium hover:bg-eucalyptus-200 transition-colors"
                >
                  Remove
                </button>
              )}
            </div>
            {promoError && (
              <p className="text-sm text-red-600 mt-2">{promoError}</p>
            )}
            {promoApplied && (
              <p className="text-sm text-eucalyptus-700 font-medium mt-2 flex items-center gap-1">
                <Check size={16} />
                Promo code applied! {discount}% discount
              </p>
            )}
          </div>

          <div className="bg-slate-50 rounded-xl p-6 mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-mist-700">Challenge Price</span>
              <span className={`text-lg font-medium ${promoApplied ? 'line-through text-mist-500' : 'text-forest-900'}`}>
                £{price.toFixed(2)}
              </span>
            </div>
            {promoApplied && (
              <>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-mist-700">Discount ({discount}%)</span>
                  <span className="text-lg font-medium text-eucalyptus-700">
                    -£{(price * discount / 100).toFixed(2)}
                  </span>
                </div>
                <div className="border-t border-sand-300 pt-3"></div>
              </>
            )}
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-forest-900">Total</span>
              <span className="text-2xl font-bold text-forest-900">
                £{finalPrice.toFixed(2)}
              </span>
            </div>
          </div>

          <button
            onClick={handleSimulatePayment}
            disabled={processing}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-eucalyptus-600 to-teal-600 text-white rounded-xl font-semibold hover:from-eucalyptus-700 hover:to-teal-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {processing ? (
              <>Processing...</>
            ) : (
              <>
                <Lock size={20} />
                Begin My Journey
              </>
            )}
          </button>

          <button
            onClick={() => {
              if (onNavigate) {
                onNavigate('challenges');
              } else {
                onClose();
              }
            }}
            className="w-full mt-3 px-6 py-3 bg-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-300 transition-colors"
          >
            Not Right Now
          </button>

          <p className="text-xs text-center text-mist-600 mt-4 leading-relaxed">
            By unlocking this challenge, you confirm you've read our terms. Your access will expire 50 days from today. This is a simulated payment for demonstration purposes.
          </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
