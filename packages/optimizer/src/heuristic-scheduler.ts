import {
  OptimizerEngine,
  OptimizationInput,
  Schedule,
  Assignment,
  Resource,
  Requirement,
  TimeSlot,
  Constraint,
} from './types';
import { ConstraintValidator } from './constraint-validator';

/**
 * A greedy heuristic scheduler that assigns resources to requirements
 * based on priority and constraint satisfaction.
 *
 * Algorithm:
 * 1. Sort requirements by priority
 * 2. For each requirement, find suitable resources
 * 3. Assign resources that best satisfy constraints
 * 4. Track resource utilization to avoid conflicts
 */
export class HeuristicScheduler implements OptimizerEngine {
  private validator: ConstraintValidator;

  constructor() {
    this.validator = new ConstraintValidator();
  }

  async optimize(input: OptimizationInput): Promise<Schedule> {
    const {
      resources,
      requirements,
      existingAssignments = [],
      config = {},
    } = input;

    const {
      maxIterations = 1000,
      timeout = 30000,
      allowPartialSolutions = true,
      preferenceWeight = 1.0,
    } = config;

    const startTime = Date.now();
    const assignments: Assignment[] = [...existingAssignments];
    const unmetRequirements: string[] = [];

    // Track resource utilization (resourceId -> list of assigned time slots)
    const resourceUtilization = new Map<string, TimeSlot[]>();

    // Initialize utilization with existing assignments
    for (const assignment of existingAssignments) {
      const slots = resourceUtilization.get(assignment.resourceId) || [];
      slots.push(assignment.timeSlot);
      resourceUtilization.set(assignment.resourceId, slots);
    }

    // Sort requirements by priority (higher priority first)
    const sortedRequirements = [...requirements].sort(
      (a, b) => (b.priority || 0) - (a.priority || 0)
    );

    let iterations = 0;

    for (const requirement of sortedRequirements) {
      if (Date.now() - startTime > timeout) {
        console.warn('Optimization timeout reached');
        break;
      }

      iterations++;
      if (iterations > maxIterations) {
        console.warn('Max iterations reached');
        break;
      }

      // Generate time slots for this requirement
      const timeSlots = this.generateTimeSlots(requirement);

      // Find suitable resources for this requirement
      const suitableResources = this.findSuitableResources(
        resources,
        requirement,
        resourceUtilization,
        timeSlots
      );

      if (suitableResources.length < requirement.count) {
        if (!allowPartialSolutions) {
          unmetRequirements.push(requirement.id);
          continue;
        }
      }

      // Assign up to 'count' resources
      const assignedCount = Math.min(requirement.count, suitableResources.length);

      for (let i = 0; i < assignedCount; i++) {
        const { resource, slot, score } = suitableResources[i];

        const assignment: Assignment = {
          requirementId: requirement.id,
          resourceId: resource.id,
          timeSlot: slot,
        };

        assignments.push(assignment);

        // Update resource utilization
        const slots = resourceUtilization.get(resource.id) || [];
        slots.push(slot);
        resourceUtilization.set(resource.id, slots);
      }

      if (assignedCount < requirement.count) {
        unmetRequirements.push(requirement.id);
      }
    }

    // Calculate overall score
    const score = this.calculateScheduleScore(assignments, requirements, preferenceWeight);

    return {
      assignments,
      score,
      unmetRequirements,
    };
  }

  validateConstraints(resource: Resource, slot: TimeSlot, constraints: Constraint[]): boolean {
    const dummyAssignment: Assignment = {
      requirementId: '',
      resourceId: resource.id,
      timeSlot: slot,
    };
    return this.validator.validate(resource, slot, constraints, dummyAssignment);
  }

  /**
   * Generate time slots based on requirement's time window
   */
  private generateTimeSlots(requirement: Requirement): TimeSlot[] {
    const { timeWindow } = requirement;
    const slots: TimeSlot[] = [];

    const start = new Date(timeWindow.start);
    const end = new Date(timeWindow.end);
    const durationMinutes = timeWindow.durationMinutes || this.calculateDuration(start, end);

    // For simplicity, create a single slot spanning the entire window
    // In a more sophisticated version, this could split into multiple slots
    slots.push({
      id: `slot-${requirement.id}`,
      start,
      end,
      meta: { durationMinutes },
    });

    return slots;
  }

  /**
   * Find resources that can fulfill the requirement
   */
  private findSuitableResources(
    resources: Resource[],
    requirement: Requirement,
    utilization: Map<string, TimeSlot[]>,
    timeSlots: TimeSlot[]
  ): Array<{ resource: Resource; slot: TimeSlot; score: number }> {
    const suitable: Array<{ resource: Resource; slot: TimeSlot; score: number }> = [];

    // Filter resources by type
    const matchingResources = resources.filter(r => r.type === requirement.resourceType);

    for (const resource of matchingResources) {
      for (const slot of timeSlots) {
        // Check if resource is already assigned during this time
        if (this.hasConflict(resource.id, slot, utilization)) {
          continue;
        }

        // Create a dummy assignment for validation
        const dummyAssignment: Assignment = {
          requirementId: requirement.id,
          resourceId: resource.id,
          timeSlot: slot,
        };

        // Validate hard constraints
        if (!this.validator.validate(resource, slot, requirement.constraints, dummyAssignment)) {
          continue;
        }

        // Calculate preference score
        const preferenceScore = this.validator.calculatePreferenceScore(
          resource,
          slot,
          requirement.constraints
        );

        suitable.push({ resource, slot, score: preferenceScore });
      }
    }

    // Sort by score (higher is better)
    suitable.sort((a, b) => b.score - a.score);

    return suitable;
  }

  /**
   * Check if a resource has a time conflict
   */
  private hasConflict(
    resourceId: string,
    slot: TimeSlot,
    utilization: Map<string, TimeSlot[]>
  ): boolean {
    const assignedSlots = utilization.get(resourceId) || [];

    return assignedSlots.some(
      assigned =>
        (slot.start >= assigned.start && slot.start < assigned.end) ||
        (slot.end > assigned.start && slot.end <= assigned.end) ||
        (slot.start <= assigned.start && slot.end >= assigned.end)
    );
  }

  /**
   * Calculate overall schedule score
   */
  private calculateScheduleScore(
    assignments: Assignment[],
    requirements: Requirement[],
    preferenceWeight: number
  ): number {
    let score = 0;

    // Base score: number of assignments
    score += assignments.length * 10;

    // Penalty for unmet requirements
    const metRequirements = new Map<string, number>();
    for (const assignment of assignments) {
      const count = metRequirements.get(assignment.requirementId) || 0;
      metRequirements.set(assignment.requirementId, count + 1);
    }

    for (const requirement of requirements) {
      const met = metRequirements.get(requirement.id) || 0;
      const deficit = requirement.count - met;
      if (deficit > 0) {
        score -= deficit * 20 * (requirement.priority || 1);
      }
    }

    return Math.max(0, score);
  }

  /**
   * Calculate duration between two dates in minutes
   */
  private calculateDuration(start: Date, end: Date): number {
    return Math.floor((end.getTime() - start.getTime()) / (1000 * 60));
  }
}
