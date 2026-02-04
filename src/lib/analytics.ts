import { supabase } from './supabase';

declare global {
  interface Window {
    gtag: (command: string, ...args: any[]) => void;
    dataLayer: any[];
  }
}

interface EventProperties {
  [key: string]: any;
}

interface PageViewMetadata {
  page_path?: string;
  page_title?: string;
  user_role?: string;
  is_authenticated?: boolean;
  [key: string]: any;
}

interface ConversionData {
  value?: number;
  currency?: string;
  transaction_id?: string;
  [key: string]: any;
}

let userId: string | null = null;
let sessionId: string | null = null;
let sessionStartTime: number | null = null;

const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;
const isAnalyticsEnabled = Boolean(GA_MEASUREMENT_ID && GA_MEASUREMENT_ID.startsWith('G-'));

function hasAnalyticsConsent(): boolean {
  try {
    const consent = localStorage.getItem('cookie_consent');
    if (!consent) return false;
    const parsed = JSON.parse(consent);
    return parsed.analytics === true;
  } catch {
    return false;
  }
}

function loadGoogleAnalytics() {
  if (!isAnalyticsEnabled || typeof window === 'undefined') return;

  if (!hasAnalyticsConsent()) return;

  if (typeof window.gtag !== 'undefined') return;

  const script1 = document.createElement('script');
  script1.async = true;
  script1.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script1);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false
  });
}

export function initializeAnalytics(user_id?: string) {
  loadGoogleAnalytics();
  if (user_id) {
    userId = user_id;
    if (isAnalyticsEnabled && typeof window !== 'undefined' && window.gtag) {
      window.gtag('config', GA_MEASUREMENT_ID, {
        user_id: user_id,
      });
    }
  }

  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    sessionStartTime = Date.now();
    trackEvent('session_start', {
      session_id: sessionId,
    });
  }
}

export function trackEvent(eventName: string, properties?: EventProperties) {
  try {
    const eventData = {
      ...properties,
      user_id: userId,
      session_id: sessionId,
      timestamp: new Date().toISOString(),
    };

    if (isAnalyticsEnabled && typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', eventName, eventData);
    }

    if (import.meta.env.DEV) {
      console.log('[Analytics] Event:', eventName, eventData);
    }
  } catch (error) {
    console.error('[Analytics] Error tracking event:', error);
  }
}

export function trackPageView(pageName: string, metadata?: PageViewMetadata) {
  try {
    const pageData = {
      page_title: pageName,
      page_path: window.location.pathname,
      ...metadata,
      user_id: userId,
      session_id: sessionId,
      timestamp: new Date().toISOString(),
    };

    if (isAnalyticsEnabled && typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'page_view', pageData);
    }

    trackResourceUsage(pageName);

    if (import.meta.env.DEV) {
      console.log('[Analytics] Page View:', pageName, pageData);
    }
  } catch (error) {
    console.error('[Analytics] Error tracking page view:', error);
  }
}

export function trackConversion(conversionName: string, data?: ConversionData) {
  try {
    const conversionData = {
      ...data,
      user_id: userId,
      session_id: sessionId,
      timestamp: new Date().toISOString(),
    };

    if (isAnalyticsEnabled && typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'conversion', {
        conversion_name: conversionName,
        ...conversionData,
      });

      if (data?.value) {
        window.gtag('event', 'purchase', {
          value: data.value,
          currency: data.currency || 'USD',
          transaction_id: data.transaction_id,
        });
      }
    }

    if (import.meta.env.DEV) {
      console.log('[Analytics] Conversion:', conversionName, conversionData);
    }
  } catch (error) {
    console.error('[Analytics] Error tracking conversion:', error);
  }
}

export function trackFormSubmission(formName: string, success: boolean, errorMessage?: string) {
  trackEvent('form_submission', {
    form_name: formName,
    success,
    error_message: errorMessage,
  });
}

export function trackFormAbandonment(formName: string, fieldName?: string) {
  trackEvent('form_abandonment', {
    form_name: formName,
    last_field: fieldName,
  });
}

export function trackAssessmentProgress(assessmentType: string, step: number, totalSteps: number) {
  trackEvent('assessment_progress', {
    assessment_type: assessmentType,
    step,
    total_steps: totalSteps,
    progress_percentage: Math.round((step / totalSteps) * 100),
  });
}

export function trackAssessmentCompletion(assessmentType: string, timeSpent?: number) {
  trackEvent('assessment_completed', {
    assessment_type: assessmentType,
    time_spent_seconds: timeSpent,
  });
}

export function trackUserJourney(fromPage: string, toPage: string) {
  trackEvent('navigation', {
    from_page: fromPage,
    to_page: toPage,
  });
}

export function trackSessionEnd() {
  if (sessionStartTime) {
    const sessionDuration = (Date.now() - sessionStartTime) / 1000;
    trackEvent('session_end', {
      session_id: sessionId,
      duration_seconds: Math.round(sessionDuration),
    });
  }
}

export async function trackResourceUsage(resourceName: string) {
  try {
    if (!userId) return;

    const { error } = await supabase.rpc('track_resource_usage', {
      p_user_id: userId,
      p_resource_name: resourceName,
    });

    if (error && import.meta.env.DEV) {
      console.error('[Analytics] Error tracking resource usage:', error);
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('[Analytics] Error calling track_resource_usage:', error);
    }
  }
}

export function trackEngagement(engagementType: string, details?: EventProperties) {
  trackEvent('engagement', {
    engagement_type: engagementType,
    ...details,
  });
}

export function trackRetention(cohort: string, daysSinceSignup: number) {
  trackEvent('retention_check', {
    cohort,
    days_since_signup: daysSinceSignup,
  });
}

export function trackFeatureAdoption(featureName: string, adopted: boolean) {
  trackEvent('feature_adoption', {
    feature_name: featureName,
    adopted,
  });
}

export { userId, sessionId };
