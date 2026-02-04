import { useState } from 'react';
import { X, Lock, Check } from 'lucide-react';
import { redirectToCheckout } from '../lib/stripe';
import { useAuth } from '../contexts/AuthContext';
import { trackEvent } from '../lib/analytics';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  featureName: string;
}

export function PaywallModal({
  isOpen,
  onClose,
  title,
  description,
  featureName,
}: PaywallModalProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubscription = async (planType: 'weekly_membership' | 'program_15week') => {
    if (!user) return;

    trackEvent('paywall_subscription_clicked', {
      plan_type: planType,
      feature: featureName,
    });

    setLoading(planType);
    try {
      await redirectToCheckout({
        type: 'subscription',
        email: user.email || '',
        metadata: { planType },
        successUrl: `${window.location.origin}${window.location.pathname}?success=true`,
        cancelUrl: `${window.location.origin}${window.location.pathname}`,
      });
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to start checkout. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="relative bg-gradient-to-br from-teal-100 to-sky-100 p-8 rounded-t-2xl">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/50 rounded-full transition-colors"
          >
            <X size={20} className="text-slate-800" />
          </button>

          <div className="flex items-center gap-3 mb-3">
            <div className="bg-teal-600 w-12 h-12 rounded-full flex items-center justify-center">
              <Lock className="text-white" size={24} />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">
              {title}
            </h2>
          </div>
          <p className="text-slate-700 text-sm">
            {description}
          </p>
        </div>

        <div className="p-8">
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
              <h3 className="text-xl font-bold text-slate-800 mb-2">
                Weekly Membership
              </h3>
              <div className="text-3xl font-bold text-teal-600 mb-2">
                $19<span className="text-sm text-slate-600">/wk</span>
              </div>
              <p className="text-slate-600 text-sm mb-4">AUD, Inc. GST</p>

              <ul className="space-y-2 mb-6">
                <li className="flex items-start">
                  <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                  <span className="text-slate-700 text-sm">All interactive tools</span>
                </li>
                <li className="flex items-start">
                  <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                  <span className="text-slate-700 text-sm">All challenges included</span>
                </li>
                <li className="flex items-start">
                  <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                  <span className="text-slate-700 text-sm">Message facilitator support</span>
                </li>
                <li className="flex items-start">
                  <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                  <span className="text-slate-700 text-sm">10% off sessions</span>
                </li>
              </ul>

              <button
                onClick={() => handleSubscription('weekly_membership')}
                disabled={loading === 'weekly_membership'}
                className="w-full bg-teal-500 text-white py-3 rounded-md hover:bg-teal-600 transition-colors font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading === 'weekly_membership' ? 'Loading...' : 'Subscribe'}
              </button>
            </div>

            <div className="bg-white rounded-lg shadow-xl border-2 border-teal-500 p-6 relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-teal-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                  Best Value
                </span>
              </div>

              <h3 className="text-xl font-bold text-slate-800 mb-2">
                15-Week Program
              </h3>
              <div className="text-3xl font-bold text-teal-600 mb-2">
                $17<span className="text-sm text-slate-600">/wk</span>
              </div>
              <p className="text-slate-600 text-sm mb-4">AUD, Inc. GST</p>

              <ul className="space-y-2 mb-6">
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
                <li className="flex items-start">
                  <Check className="text-teal-600 mr-2 flex-shrink-0 mt-0.5" size={16} />
                  <span className="text-slate-700 text-sm">Facilitator support</span>
                </li>
              </ul>

              <button
                onClick={() => handleSubscription('program_15week')}
                disabled={loading === 'program_15week'}
                className="w-full bg-teal-600 text-white py-3 rounded-md hover:bg-teal-700 transition-colors font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading === 'program_15week' ? 'Loading...' : 'Start Program'}
              </button>
            </div>
          </div>

          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg">
            <p className="text-sm text-amber-900">
              <strong>Important:</strong> This is not a crisis service. If you're in crisis or need immediate support,
              please contact emergency services or call Lifeline on 13 11 14.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
