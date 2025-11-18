/**
 * Core types for the scheduling optimizer
 */

export type ResourceType = 'person' | 'room' | 'asset' | string;

export interface Resource {
  id: string;
  name: string;
  type: ResourceType;
  attributes: Record<string, any>;
}

export interface TimeSlot {
  id: string;
  start: Date;
  end: Date;
  meta?: Record<string, any>;
}

export interface TimeWindow {
  start: Date;
  end: Date;
  durationMinutes?: number;
}

export interface Constraint {
  type: 'required_skill' | 'max_hours' | 'availability' | 'preference' | 'custom';
  field?: string;
  operator?: 'eq' | 'ne' | 'gt' | 'lt' | 'gte' | 'lte' | 'in' | 'contains';
  value?: any;
  customValidator?: (resource: Resource, slot: TimeSlot, assignment: Assignment) => boolean;
}

export interface Requirement {
  id: string;
  resourceType: ResourceType;
  count: number;
  timeWindow: TimeWindow;
  constraints: Constraint[];
  priority?: number; // Higher = more important
}

export interface Assignment {
  requirementId: string;
  resourceId: string;
  timeSlot: TimeSlot;
}

export interface Schedule {
  assignments: Assignment[];
  score: number;
  unmetRequirements: string[]; // IDs of requirements that couldn't be satisfied
}

export interface OptimizationInput {
  resources: Resource[];
  requirements: Requirement[];
  existingAssignments?: Assignment[]; // For incremental optimization
  config?: OptimizationConfig;
}

export interface OptimizationConfig {
  maxIterations?: number;
  timeout?: number; // milliseconds
  allowPartialSolutions?: boolean;
  preferenceWeight?: number; // Weight for soft constraints
}

export interface OptimizerEngine {
  optimize(input: OptimizationInput): Promise<Schedule>;
  validateConstraints(resource: Resource, slot: TimeSlot, constraints: Constraint[]): boolean;
}
