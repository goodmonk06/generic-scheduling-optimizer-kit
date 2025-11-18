/**
 * Simple metrics collection and tracking
 * Can be extended to integrate with Prometheus, DataDog, etc.
 */

export interface MetricLabels {
  [key: string]: string | number;
}

export interface CounterMetric {
  name: string;
  value: number;
  labels: MetricLabels;
  timestamp: Date;
}

export interface HistogramMetric {
  name: string;
  value: number;
  labels: MetricLabels;
  timestamp: Date;
}

export interface GaugeMetric {
  name: string;
  value: number;
  labels: MetricLabels;
  timestamp: Date;
}

class Metrics {
  private counters: Map<string, number> = new Map();
  private gauges: Map<string, number> = new Map();
  private histograms: Map<string, number[]> = new Map();

  /**
   * Increment a counter metric
   */
  incrementCounter(name: string, labels: MetricLabels = {}, value = 1): void {
    const key = this.getKey(name, labels);
    const current = this.counters.get(key) || 0;
    this.counters.set(key, current + value);
  }

  /**
   * Set a gauge metric
   */
  setGauge(name: string, value: number, labels: MetricLabels = {}): void {
    const key = this.getKey(name, labels);
    this.gauges.set(key, value);
  }

  /**
   * Record a histogram value (for timing, sizes, etc.)
   */
  recordHistogram(name: string, value: number, labels: MetricLabels = {}): void {
    const key = this.getKey(name, labels);
    const values = this.histograms.get(key) || [];
    values.push(value);
    this.histograms.set(key, values);

    // Keep only last 1000 values to prevent memory issues
    if (values.length > 1000) {
      values.shift();
    }
  }

  /**
   * Time a function execution and record as histogram
   */
  async time<T>(
    name: string,
    labels: MetricLabels = {},
    fn: () => Promise<T>
  ): Promise<T> {
    const start = Date.now();
    try {
      const result = await fn();
      const duration = Date.now() - start;
      this.recordHistogram(name, duration, labels);
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      this.recordHistogram(name, duration, { ...labels, error: 'true' });
      throw error;
    }
  }

  /**
   * Get counter value
   */
  getCounter(name: string, labels: MetricLabels = {}): number {
    const key = this.getKey(name, labels);
    return this.counters.get(key) || 0;
  }

  /**
   * Get gauge value
   */
  getGauge(name: string, labels: MetricLabels = {}): number {
    const key = this.getKey(name, labels);
    return this.gauges.get(key) || 0;
  }

  /**
   * Get histogram statistics
   */
  getHistogramStats(name: string, labels: MetricLabels = {}): {
    count: number;
    min: number;
    max: number;
    avg: number;
    p50: number;
    p95: number;
    p99: number;
  } | null {
    const key = this.getKey(name, labels);
    const values = this.histograms.get(key);

    if (!values || values.length === 0) {
      return null;
    }

    const sorted = [...values].sort((a, b) => a - b);
    const count = sorted.length;
    const sum = sorted.reduce((a, b) => a + b, 0);

    return {
      count,
      min: sorted[0],
      max: sorted[count - 1],
      avg: sum / count,
      p50: sorted[Math.floor(count * 0.5)],
      p95: sorted[Math.floor(count * 0.95)],
      p99: sorted[Math.floor(count * 0.99)],
    };
  }

  /**
   * Get all metrics
   */
  getAllMetrics(): {
    counters: Map<string, number>;
    gauges: Map<string, number>;
    histograms: Map<string, ReturnType<typeof this.getHistogramStats>>;
  } {
    const histogramStats = new Map<string, ReturnType<typeof this.getHistogramStats>>();

    for (const [key, _] of this.histograms) {
      const [name, labelsStr] = key.split('|');
      const labels = labelsStr ? JSON.parse(labelsStr) : {};
      histogramStats.set(key, this.getHistogramStats(name, labels));
    }

    return {
      counters: new Map(this.counters),
      gauges: new Map(this.gauges),
      histograms: histogramStats,
    };
  }

  /**
   * Reset all metrics
   */
  reset(): void {
    this.counters.clear();
    this.gauges.clear();
    this.histograms.clear();
  }

  /**
   * Create a unique key from name and labels
   */
  private getKey(name: string, labels: MetricLabels): string {
    const sortedLabels = Object.keys(labels)
      .sort()
      .reduce((acc, key) => ({ ...acc, [key]: labels[key] }), {});

    return Object.keys(sortedLabels).length > 0
      ? `${name}|${JSON.stringify(sortedLabels)}`
      : name;
  }
}

// Export singleton instance
export const metrics = new Metrics();

/**
 * Common metric names used throughout the application
 */
export const METRICS = {
  // HTTP
  HTTP_REQUESTS_TOTAL: 'http_requests_total',
  HTTP_REQUEST_DURATION: 'http_request_duration_ms',
  HTTP_ERRORS_TOTAL: 'http_errors_total',

  // Database
  DB_QUERIES_TOTAL: 'db_queries_total',
  DB_QUERY_DURATION: 'db_query_duration_ms',
  DB_ERRORS_TOTAL: 'db_errors_total',

  // Optimization
  OPTIMIZATIONS_TOTAL: 'optimizations_total',
  OPTIMIZATION_DURATION: 'optimization_duration_ms',
  OPTIMIZATION_SCORE: 'optimization_score',
  OPTIMIZATION_ASSIGNMENTS: 'optimization_assignments',
  OPTIMIZATION_UNMET_REQUIREMENTS: 'optimization_unmet_requirements',

  // Resources
  RESOURCES_TOTAL: 'resources_total',
  SCENARIOS_TOTAL: 'scenarios_total',
  REQUIREMENTS_TOTAL: 'requirements_total',
  SOLUTIONS_TOTAL: 'solutions_total',
};
