import { Resource, TimeSlot, Constraint, Assignment } from './types';

/**
 * Validates constraints against resources and time slots
 */
export class ConstraintValidator {
  /**
   * Check if a resource satisfies all constraints for a given time slot
   */
  validate(
    resource: Resource,
    slot: TimeSlot,
    constraints: Constraint[],
    assignment: Assignment
  ): boolean {
    return constraints.every(constraint =>
      this.validateSingleConstraint(resource, slot, constraint, assignment)
    );
  }

  /**
   * Validate a single constraint
   */
  private validateSingleConstraint(
    resource: Resource,
    slot: TimeSlot,
    constraint: Constraint,
    assignment: Assignment
  ): boolean {
    switch (constraint.type) {
      case 'required_skill':
        return this.validateRequiredSkill(resource, constraint);

      case 'availability':
        return this.validateAvailability(resource, slot, constraint);

      case 'max_hours':
        return this.validateMaxHours(resource, slot, constraint);

      case 'preference':
        // Soft constraint - always returns true but affects score
        return true;

      case 'custom':
        if (constraint.customValidator) {
          return constraint.customValidator(resource, slot, assignment);
        }
        return true;

      default:
        return this.validateGenericConstraint(resource, constraint);
    }
  }

  private validateRequiredSkill(resource: Resource, constraint: Constraint): boolean {
    if (!constraint.field || !constraint.value) return true;

    const skillValue = this.getNestedValue(resource.attributes, constraint.field);

    if (constraint.operator === 'in') {
      return Array.isArray(constraint.value) && constraint.value.includes(skillValue);
    }

    if (constraint.operator === 'contains' && Array.isArray(skillValue)) {
      return skillValue.includes(constraint.value);
    }

    return skillValue === constraint.value;
  }

  private validateAvailability(
    resource: Resource,
    slot: TimeSlot,
    constraint: Constraint
  ): boolean {
    // Check if resource has availability defined
    const availability = resource.attributes.availability;
    if (!availability) return true; // No availability constraint = always available

    // availability can be an array of time windows
    if (Array.isArray(availability)) {
      return availability.some(window =>
        this.timeSlotWithinWindow(slot, window)
      );
    }

    return true;
  }

  private validateMaxHours(
    resource: Resource,
    slot: TimeSlot,
    constraint: Constraint
  ): boolean {
    // This would need access to all assignments to calculate total hours
    // For now, we'll assume this is validated at a higher level
    return true;
  }

  private validateGenericConstraint(resource: Resource, constraint: Constraint): boolean {
    if (!constraint.field) return true;

    const value = this.getNestedValue(resource.attributes, constraint.field);
    const targetValue = constraint.value;

    switch (constraint.operator) {
      case 'eq':
        return value === targetValue;
      case 'ne':
        return value !== targetValue;
      case 'gt':
        return value > targetValue;
      case 'lt':
        return value < targetValue;
      case 'gte':
        return value >= targetValue;
      case 'lte':
        return value <= targetValue;
      case 'in':
        return Array.isArray(targetValue) && targetValue.includes(value);
      case 'contains':
        return Array.isArray(value) && value.includes(targetValue);
      default:
        return true;
    }
  }

  private timeSlotWithinWindow(
    slot: TimeSlot,
    window: { start: string | Date; end: string | Date }
  ): boolean {
    const windowStart = new Date(window.start);
    const windowEnd = new Date(window.end);

    return slot.start >= windowStart && slot.end <= windowEnd;
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  /**
   * Calculate a score for how well a resource matches preferences
   */
  calculatePreferenceScore(
    resource: Resource,
    slot: TimeSlot,
    constraints: Constraint[]
  ): number {
    let score = 0;
    const preferenceConstraints = constraints.filter(c => c.type === 'preference');

    for (const constraint of preferenceConstraints) {
      if (constraint.field && constraint.value !== undefined) {
        const value = this.getNestedValue(resource.attributes, constraint.field);
        if (value === constraint.value) {
          score += 1;
        }
      }
    }

    return score;
  }
}
