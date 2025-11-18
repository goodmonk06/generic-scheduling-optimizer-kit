export interface Resource {
  id: string;
  name: string;
  type: string;
  attributes: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface TimeSlot {
  id: string;
  start: string;
  end: string;
  meta: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface TimeWindow {
  start: string;
  end: string;
  durationMinutes?: number;
}

export interface Constraint {
  type: 'required_skill' | 'max_hours' | 'availability' | 'preference' | 'custom';
  field?: string;
  operator?: 'eq' | 'ne' | 'gt' | 'lt' | 'gte' | 'lte' | 'in' | 'contains';
  value?: any;
}

export interface Requirement {
  id: string;
  scenarioId: string;
  resourceType: string;
  count: number;
  timeWindow: TimeWindow;
  constraints: Constraint[];
  priority: number;
  createdAt: string;
  updatedAt: string;
}

export interface Assignment {
  requirementId: string;
  resourceId: string;
  timeSlot: {
    id: string;
    start: string;
    end: string;
    meta?: Record<string, any>;
  };
}

export interface Solution {
  id: string;
  scenarioId: string;
  solution: {
    assignments: Assignment[];
    score: number;
    unmetRequirements: string[];
  };
  score: number;
  createdAt: string;
}

export interface Scenario {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  requirements?: Requirement[];
  solutions?: Solution[];
  _count?: {
    requirements: number;
    solutions: number;
  };
}

export interface OptimizationConfig {
  resourceIds?: string[];
  config?: {
    maxIterations?: number;
    timeout?: number;
    allowPartialSolutions?: boolean;
    preferenceWeight?: number;
  };
}
