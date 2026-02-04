/**
 * Lightweight Performance Monitoring
 *
 * Captures key performance metrics without logging sensitive data.
 * Only enabled when VITE_ENABLE_PERFORMANCE_MONITORING is set.
 */

interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  type: 'page-load' | 'api-call' | 'render' | 'error';
}

class PerformanceMonitor {
  private enabled: boolean;
  private metrics: PerformanceMetric[] = [];
  private maxMetrics = 100; // Keep only last 100 metrics

  constructor() {
    this.enabled = import.meta.env.VITE_ENABLE_PERFORMANCE_MONITORING === 'true';

    if (this.enabled) {
      this.initializeMonitoring();
    }
  }

  private initializeMonitoring() {
    // Monitor page load performance
    if (typeof window !== 'undefined' && window.performance) {
      window.addEventListener('load', () => {
        setTimeout(() => {
          const perfData = window.performance.timing;
          const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;

          this.recordMetric('page-load', pageLoadTime, 'page-load');
        }, 0);
      });
    }
  }

  private recordMetric(name: string, value: number, type: PerformanceMetric['type']) {
    if (!this.enabled) return;

    const metric: PerformanceMetric = {
      name,
      value,
      timestamp: Date.now(),
      type,
    };

    this.metrics.push(metric);

    // Keep only last N metrics to avoid memory issues
    if (this.metrics.length > this.maxMetrics) {
      this.metrics.shift();
    }

    // Log to console in development
    if (import.meta.env.DEV) {
      console.log(`[Performance] ${type}: ${name} = ${value}ms`);
    }
  }

  /**
   * Track API call latency
   */
  trackApiCall(endpoint: string, duration: number) {
    // Remove sensitive data from endpoint (query params, IDs)
    const sanitizedEndpoint = endpoint.split('?')[0].replace(/\/[0-9a-f-]{36}/gi, '/:id');
    this.recordMetric(`api:${sanitizedEndpoint}`, duration, 'api-call');
  }

  /**
   * Track component render time
   */
  trackRender(componentName: string, duration: number) {
    this.recordMetric(`render:${componentName}`, duration, 'render');
  }

  /**
   * Track errors (non-sensitive only)
   */
  trackError(errorType: string) {
    this.recordMetric(`error:${errorType}`, 1, 'error');
  }

  /**
   * Get performance summary
   */
  getSummary() {
    if (!this.enabled) return null;

    const summary: Record<string, { count: number; avg: number; max: number; min: number }> = {};

    this.metrics.forEach((metric) => {
      const key = `${metric.type}:${metric.name}`;

      if (!summary[key]) {
        summary[key] = { count: 0, avg: 0, max: 0, min: Infinity };
      }

      summary[key].count++;
      summary[key].max = Math.max(summary[key].max, metric.value);
      summary[key].min = Math.min(summary[key].min, metric.value);
      summary[key].avg = (summary[key].avg * (summary[key].count - 1) + metric.value) / summary[key].count;
    });

    return summary;
  }

  /**
   * Get slow operations (> 1000ms)
   */
  getSlowOperations() {
    if (!this.enabled) return [];

    return this.metrics
      .filter(m => m.value > 1000)
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }

  /**
   * Clear all metrics
   */
  clear() {
    this.metrics = [];
  }
}

// Singleton instance
export const performanceMonitor = new PerformanceMonitor();

/**
 * Higher-order function to measure async function execution time
 */
export function measureAsync<T>(
  fn: () => Promise<T>,
  metricName: string,
  type: 'api-call' | 'render' = 'api-call'
): Promise<T> {
  const start = performance.now();

  return fn().finally(() => {
    const duration = performance.now() - start;
    if (type === 'api-call') {
      performanceMonitor.trackApiCall(metricName, duration);
    } else {
      performanceMonitor.trackRender(metricName, duration);
    }
  });
}

/**
 * Hook for measuring component render time
 */
export function useMeasureRender(componentName: string) {
  if (!import.meta.env.VITE_ENABLE_PERFORMANCE_MONITORING) return;

  const startTime = performance.now();

  return () => {
    const duration = performance.now() - startTime;
    performanceMonitor.trackRender(componentName, duration);
  };
}

/**
 * Utility to log performance summary (for debugging)
 */
export function logPerformanceSummary() {
  const summary = performanceMonitor.getSummary();
  const slowOps = performanceMonitor.getSlowOperations();

  if (summary) {
    console.group('Performance Summary');
    console.table(summary);
    console.groupEnd();
  }

  if (slowOps.length > 0) {
    console.group('Slow Operations (>1s)');
    console.table(slowOps);
    console.groupEnd();
  }
}

// Expose performance monitor globally in development
if (import.meta.env.DEV && typeof window !== 'undefined') {
  (window as any).__performanceMonitor = {
    getSummary: () => performanceMonitor.getSummary(),
    getSlowOperations: () => performanceMonitor.getSlowOperations(),
    clear: () => performanceMonitor.clear(),
    logSummary: logPerformanceSummary,
  };
}
