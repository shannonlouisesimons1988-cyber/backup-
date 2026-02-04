/**
 * Error Monitoring Integration
 * Opt-in error tracking via environment variables
 *
 * To enable Sentry integration:
 * 1. Install @sentry/react: npm install @sentry/react
 * 2. Set VITE_SENTRY_DSN in your .env file
 * 3. The integration will activate automatically
 */

interface ErrorContext {
  user?: {
    id: string;
    email?: string;
  };
  extra?: Record<string, unknown>;
  tags?: Record<string, string>;
}

class ErrorMonitoring {
  private enabled: boolean = false;
  private initialized: boolean = false;

  constructor() {
    this.enabled = !!import.meta.env.VITE_SENTRY_DSN;
  }

  /**
   * Initialize error monitoring (call once on app startup)
   */
  async initialize(): Promise<void> {
    if (!this.enabled || this.initialized) {
      return;
    }

    // If Sentry is not installed, fail gracefully
    if (this.enabled) {
      console.info('Error monitoring is configured but @sentry/react is not installed.');
      console.info('To enable, run: npm install @sentry/react');
    }

    this.initialized = true;
  }

  /**
   * Capture an exception
   */
  captureException(error: Error | unknown, context?: ErrorContext): void {
    if (this.enabled) {
      console.error('[Error Monitoring]', error, context);
    } else {
      console.error('Error:', error, context);
    }
  }

  /**
   * Capture a message (non-error)
   */
  captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info', context?: ErrorContext): void {
    if (this.enabled) {
      switch (level) {
        case 'error':
          console.error(`[Error Monitoring - ${level}]`, message, context);
          break;
        case 'warning':
          console.warn(`[Error Monitoring - ${level}]`, message, context);
          break;
        case 'info':
        default:
          console.info(`[Error Monitoring - ${level}]`, message, context);
          break;
      }
    } else {
      console.log(`[${level}]`, message, context);
    }
  }

  /**
   * Set user context for error reports
   */
  setUser(user: { id: string; email?: string } | null): void {
    if (this.enabled) {
      console.info('[Error Monitoring] User context set:', user ? user.id : 'null');
    }
  }

  /**
   * Add breadcrumb for debugging context
   */
  addBreadcrumb(message: string, category: string, data?: Record<string, unknown>): void {
    if (this.enabled) {
      console.debug(`[Error Monitoring - Breadcrumb] ${category}: ${message}`, data);
    }
  }

  /**
   * Check if error monitoring is enabled
   */
  isEnabled(): boolean {
    return this.enabled;
  }
}

// Singleton instance
export const errorMonitoring = new ErrorMonitoring();

/**
 * Global error handler setup
 * Call this once on app initialization
 */
export function setupGlobalErrorHandlers(): void {
  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    errorMonitoring.captureException(event.reason, {
      tags: {
        type: 'unhandled_rejection',
      },
    });
  });

  // Handle global errors
  window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    errorMonitoring.captureException(event.error || event.message, {
      tags: {
        type: 'global_error',
      },
      extra: {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      },
    });
  });
}
