import { useState, useEffect } from 'react';
import { Cookie, X } from 'lucide-react';

const CONSENT_KEY = 'cookie_consent';
const CONSENT_VERSION = '1.0';

interface ConsentPreferences {
  necessary: boolean;
  analytics: boolean;
  version: string;
  timestamp: string;
}

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const consent = getStoredConsent();
    if (!consent || consent.version !== CONSENT_VERSION) {
      setTimeout(() => setShowBanner(true), 1000);
    }
  }, []);

  const getStoredConsent = (): ConsentPreferences | null => {
    try {
      const stored = localStorage.getItem(CONSENT_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  };

  const saveConsent = (preferences: Partial<ConsentPreferences>) => {
    const consent: ConsentPreferences = {
      necessary: true,
      analytics: preferences.analytics ?? true,
      version: CONSENT_VERSION,
      timestamp: new Date().toISOString(),
    };

    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    } catch (error) {
      console.error('Failed to save consent preferences:', error);
    }

    setShowBanner(false);

    if (!consent.analytics) {
      (window as any)['ga-disable-' + import.meta.env.VITE_GA_MEASUREMENT_ID] = true;
    }
  };

  const acceptAll = () => {
    saveConsent({ analytics: true });
  };

  const rejectNonEssential = () => {
    saveConsent({ analytics: false });
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[9999] bg-white border-t border-sand-200 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 mt-1">
              <Cookie className="w-6 h-6 text-eucalyptus-600" strokeWidth={1.5} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-forest-900 mb-2">Cookie Preferences</h3>
              <p className="text-mist-700 leading-relaxed mb-4">
                We use cookies to improve your experience and understand how our platform is used.
                Essential cookies are required for the site to function, while analytics cookies help us improve our services.
              </p>

              {showDetails && (
                <div className="space-y-3 mb-4 p-4 bg-sand-50 rounded-xl">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={true}
                      disabled
                      className="mt-1"
                    />
                    <div>
                      <p className="font-semibold text-forest-900">Essential Cookies (Required)</p>
                      <p className="text-sm text-mist-600">
                        Required for authentication, security, and basic site functionality.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      defaultChecked={true}
                      id="analytics-consent"
                      className="mt-1"
                    />
                    <div>
                      <label htmlFor="analytics-consent" className="font-semibold text-forest-900 cursor-pointer">
                        Analytics Cookies (Optional)
                      </label>
                      <p className="text-sm text-mist-600">
                        Help us understand how you use our platform to improve your experience.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={acceptAll}
                  className="px-6 py-2.5 bg-eucalyptus-600 text-white rounded-lg font-semibold hover:bg-eucalyptus-700 transition-colors"
                >
                  Accept All
                </button>
                <button
                  onClick={rejectNonEssential}
                  className="px-6 py-2.5 bg-white text-forest-900 border border-sand-300 rounded-lg font-semibold hover:bg-sand-50 transition-colors"
                >
                  Essential Only
                </button>
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="px-6 py-2.5 text-mist-700 hover:text-forest-900 font-medium transition-colors"
                >
                  {showDetails ? 'Hide' : 'Customize'}
                </button>
              </div>

              <p className="text-xs text-mist-600 mt-3">
                By continuing to use our site, you agree to our use of essential cookies.
                Learn more in our <a href="/legal-privacy" className="underline hover:text-forest-900">Privacy Policy</a>.
              </p>
            </div>

            <button
              onClick={() => setShowBanner(false)}
              className="flex-shrink-0 text-mist-500 hover:text-forest-900 transition-colors"
              aria-label="Close"
            >
              <X size={24} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function hasAnalyticsConsent(): boolean {
  try {
    const consent = localStorage.getItem(CONSENT_KEY);
    if (!consent) return false;
    const parsed: ConsentPreferences = JSON.parse(consent);
    return parsed.analytics === true;
  } catch {
    return false;
  }
}
