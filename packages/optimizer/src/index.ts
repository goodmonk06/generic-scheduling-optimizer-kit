/**
 * Generic Scheduling Optimizer Kit - Core Engine
 *
 * This module provides a flexible scheduling optimization engine
 * that can be used standalone or integrated into larger systems.
 */

export * from './types';
export * from './constraint-validator';
export * from './heuristic-scheduler';

import { HeuristicScheduler } from './heuristic-scheduler';
import { OptimizerEngine } from './types';

/**
 * Create a default optimizer instance
 */
export function createOptimizer(): OptimizerEngine {
  return new HeuristicScheduler();
}

/**
 * Convenience export for the default implementation
 */
export const defaultOptimizer = createOptimizer();
