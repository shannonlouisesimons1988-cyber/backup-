import { trackEvent } from './analytics';

interface FeatureFlag {
  enabled: boolean;
  variant?: string;
  rolloutPercentage?: number;
}

interface FeatureFlags {
  [key: string]: FeatureFlag;
}

const defaultFlags: FeatureFlags = {
  new_pricing_page: {
    enabled: false,
    variant: 'control',
    rolloutPercentage: 0,
  },
  enhanced_onboarding: {
    enabled: false,
    variant: 'control',
    rolloutPercentage: 0,
  },
  advanced_analytics_dashboard: {
    enabled: false,
    variant: 'control',
    rolloutPercentage: 0,
  },
};

let userFlags: FeatureFlags = { ...defaultFlags };
let currentUserId: string | null = null;

const STORAGE_KEY = 'feature_flags';
const EXPOSURE_STORAGE_KEY = 'feature_flag_exposures';

function loadFlagsFromStorage(userId: string): FeatureFlags | null {
  try {
    const stored = localStorage.getItem(`${STORAGE_KEY}_${userId}`);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading feature flags from storage:', error);
  }
  return null;
}

function saveFlagsToStorage(userId: string, flags: FeatureFlags) {
  try {
    localStorage.setItem(`${STORAGE_KEY}_${userId}`, JSON.stringify(flags));
  } catch (error) {
    console.error('Error saving feature flags to storage:', error);
  }
}

function trackExposure(flagName: string, variant: string, enabled: boolean) {
  const exposureKey = `${flagName}_${variant}`;
  const exposures = getExposures();

  if (!exposures[exposureKey]) {
    exposures[exposureKey] = true;
    saveExposures(exposures);

    trackEvent('feature_flag_exposure', {
      flag_name: flagName,
      variant,
      enabled,
      first_exposure: true,
    });
  }
}

function getExposures(): Record<string, boolean> {
  try {
    const stored = localStorage.getItem(EXPOSURE_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    return {};
  }
}

function saveExposures(exposures: Record<string, boolean>) {
  try {
    localStorage.setItem(EXPOSURE_STORAGE_KEY, JSON.stringify(exposures));
  } catch (error) {
    console.error('Error saving exposures:', error);
  }
}

export function initializeFeatureFlags(userId?: string) {
  currentUserId = userId || null;

  if (userId) {
    const stored = loadFlagsFromStorage(userId);

    if (stored) {
      userFlags = stored;
      return;
    }
  }

  userFlags = { ...defaultFlags };

  if (userId) {
    Object.keys(userFlags).forEach((flagName) => {
      const flag = userFlags[flagName];
      if (flag.rolloutPercentage && flag.rolloutPercentage > 0) {
        const hash = hashUserId(userId, flagName);
        const userInRollout = hash < flag.rolloutPercentage;

        if (userInRollout) {
          userFlags[flagName] = {
            ...flag,
            enabled: true,
            variant: 'treatment',
          };
        }
      }
    });

    saveFlagsToStorage(userId, userFlags);
  }
}

function hashUserId(userId: string, flagName: string): number {
  let hash = 0;
  const str = userId + flagName;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash % 100);
}

export function isFeatureEnabled(flagName: string): boolean {
  const flag = userFlags[flagName];
  return flag ? flag.enabled : false;
}

export function getFeatureVariant(flagName: string): string {
  const flag = userFlags[flagName];
  const variant = flag?.variant || 'control';
  const enabled = flag?.enabled || false;

  trackExposure(flagName, variant, enabled);

  trackEvent('feature_flag_evaluated', {
    flag_name: flagName,
    variant,
    enabled,
  });

  return variant;
}

export function setFeatureFlag(flagName: string, enabled: boolean, variant?: string) {
  userFlags[flagName] = {
    ...userFlags[flagName],
    enabled,
    variant: variant || (enabled ? 'treatment' : 'control'),
  };

  if (currentUserId) {
    saveFlagsToStorage(currentUserId, userFlags);
  }
}

export { userFlags };
