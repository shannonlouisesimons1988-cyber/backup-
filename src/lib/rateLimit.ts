/**
 * Client-side rate limiting utility
 * Prevents excessive form submissions and API calls
 */

interface RateLimitEntry {
  count: number;
  firstAttempt: number;
  lastAttempt: number;
}

interface RateLimitConfig {
  maxAttempts: number;
  windowMs: number;
  blockDurationMs?: number;
}

const STORAGE_KEY_PREFIX = 'rate_limit_';

class RateLimiter {
  private storage: Storage;

  constructor() {
    this.storage = typeof window !== 'undefined' ? window.localStorage : ({} as Storage);
  }

  /**
   * Check if an action is rate limited
   * @param key Unique identifier for the action (e.g., 'login', 'contact_form')
   * @param config Rate limit configuration
   * @returns Object with isLimited boolean and remaining attempts
   */
  checkLimit(key: string, config: RateLimitConfig): {
    isLimited: boolean;
    remaining: number;
    resetAt: Date | null;
    message: string;
  } {
    const storageKey = `${STORAGE_KEY_PREFIX}${key}`;
    const now = Date.now();

    try {
      const stored = this.storage.getItem(storageKey);
      let entry: RateLimitEntry | null = stored ? JSON.parse(stored) : null;

      // Check if we're in a block period
      if (entry && entry.lastAttempt) {
        const timeSinceLastAttempt = now - entry.lastAttempt;
        if (config.blockDurationMs && timeSinceLastAttempt < config.blockDurationMs) {
          const resetAt = new Date(entry.lastAttempt + config.blockDurationMs);
          const remainingMinutes = Math.ceil((resetAt.getTime() - now) / 60000);
          return {
            isLimited: true,
            remaining: 0,
            resetAt,
            message: `Too many attempts. Please try again in ${remainingMinutes} minute${remainingMinutes !== 1 ? 's' : ''}.`
          };
        }
      }

      // Reset if window has passed
      if (!entry || (now - entry.firstAttempt) > config.windowMs) {
        entry = {
          count: 0,
          firstAttempt: now,
          lastAttempt: now
        };
      }

      // Check if limit exceeded
      if (entry.count >= config.maxAttempts) {
        const resetAt = new Date(entry.firstAttempt + config.windowMs);
        const remainingMinutes = Math.ceil((resetAt.getTime() - now) / 60000);

        // Set block period if configured
        if (config.blockDurationMs) {
          entry.lastAttempt = now;
          this.storage.setItem(storageKey, JSON.stringify(entry));
        }

        return {
          isLimited: true,
          remaining: 0,
          resetAt,
          message: `Too many attempts. Please try again in ${remainingMinutes} minute${remainingMinutes !== 1 ? 's' : ''}.`
        };
      }

      return {
        isLimited: false,
        remaining: config.maxAttempts - entry.count,
        resetAt: new Date(entry.firstAttempt + config.windowMs),
        message: ''
      };
    } catch (error) {
      console.error('Rate limit check error:', error);
      // Fail open - allow the action if storage fails
      return {
        isLimited: false,
        remaining: config.maxAttempts,
        resetAt: null,
        message: ''
      };
    }
  }

  /**
   * Record an attempt for rate limiting
   * @param key Unique identifier for the action
   * @param config Rate limit configuration
   * @returns Boolean indicating if the attempt was recorded (not rate limited)
   */
  recordAttempt(key: string, config: RateLimitConfig): boolean {
    const check = this.checkLimit(key, config);
    if (check.isLimited) {
      return false;
    }

    const storageKey = `${STORAGE_KEY_PREFIX}${key}`;
    const now = Date.now();

    try {
      const stored = this.storage.getItem(storageKey);
      let entry: RateLimitEntry = stored ? JSON.parse(stored) : {
        count: 0,
        firstAttempt: now,
        lastAttempt: now
      };

      // Reset if window has passed
      if ((now - entry.firstAttempt) > config.windowMs) {
        entry = {
          count: 0,
          firstAttempt: now,
          lastAttempt: now
        };
      }

      entry.count++;
      entry.lastAttempt = now;

      this.storage.setItem(storageKey, JSON.stringify(entry));
      return true;
    } catch (error) {
      console.error('Rate limit record error:', error);
      // Fail open - allow the action if storage fails
      return true;
    }
  }

  /**
   * Clear rate limit for a specific key (useful after successful action)
   * @param key Unique identifier for the action
   */
  clearLimit(key: string): void {
    const storageKey = `${STORAGE_KEY_PREFIX}${key}`;
    try {
      this.storage.removeItem(storageKey);
    } catch (error) {
      console.error('Rate limit clear error:', error);
    }
  }

  /**
   * Clear all rate limits (for testing or user logout)
   */
  clearAllLimits(): void {
    try {
      const keys = Object.keys(this.storage);
      keys.forEach(key => {
        if (key.startsWith(STORAGE_KEY_PREFIX)) {
          this.storage.removeItem(key);
        }
      });
    } catch (error) {
      console.error('Rate limit clear all error:', error);
    }
  }
}

// Singleton instance
export const rateLimiter = new RateLimiter();

// Predefined configurations for common actions
export const RATE_LIMIT_CONFIGS = {
  // Login attempts: 5 attempts per 15 minutes, then 30 minute block
  LOGIN: {
    maxAttempts: 5,
    windowMs: 15 * 60 * 1000, // 15 minutes
    blockDurationMs: 30 * 60 * 1000, // 30 minutes
  },

  // Form submissions: 3 attempts per 10 minutes
  FORM_SUBMISSION: {
    maxAttempts: 3,
    windowMs: 10 * 60 * 1000, // 10 minutes
    blockDurationMs: 10 * 60 * 1000, // 10 minutes
  },

  // Public forms (contact, support): 5 attempts per hour
  PUBLIC_FORM: {
    maxAttempts: 5,
    windowMs: 60 * 60 * 1000, // 1 hour
  },

  // Password reset: 3 attempts per hour
  PASSWORD_RESET: {
    maxAttempts: 3,
    windowMs: 60 * 60 * 1000, // 1 hour
    blockDurationMs: 60 * 60 * 1000, // 1 hour
  },
} as const;

/**
 * Helper function to check and record rate limit in one call
 * @param key Unique identifier for the action
 * @param config Rate limit configuration
 * @returns Object with success boolean and optional error message
 */
export function checkAndRecordRateLimit(
  key: string,
  config: RateLimitConfig
): { success: boolean; message: string } {
  const check = rateLimiter.checkLimit(key, config);

  if (check.isLimited) {
    return {
      success: false,
      message: check.message
    };
  }

  const recorded = rateLimiter.recordAttempt(key, config);

  if (!recorded) {
    return {
      success: false,
      message: check.message
    };
  }

  return {
    success: true,
    message: ''
  };
}
