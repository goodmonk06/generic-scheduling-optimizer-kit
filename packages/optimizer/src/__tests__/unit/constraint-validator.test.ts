import { describe, it, expect } from 'vitest';
import { ConstraintValidator } from '../../constraint-validator';
import { createTestResource, createTestTimeSlot, createTestRequirement } from '../fixtures/test-data';
import type { Constraint, Assignment } from '../../types';

describe('ConstraintValidator', () => {
  const validator = new ConstraintValidator();

  describe('required_skill constraints', () => {
    it('should validate when resource has required skill', () => {
      const resource = createTestResource({
        attributes: {
          certifications: ['RN', 'ICU'],
        },
      });

      const slot = createTestTimeSlot();
      const constraint: Constraint = {
        type: 'required_skill',
        field: 'certifications',
        operator: 'contains',
        value: 'RN',
      };

      const assignment: Assignment = {
        requirementId: 'req-1',
        resourceId: resource.id,
        timeSlot: slot,
      };

      const result = validator.validate(resource, slot, [constraint], assignment);
      expect(result).toBe(true);
    });

    it('should reject when resource lacks required skill', () => {
      const resource = createTestResource({
        attributes: {
          certifications: ['LPN'],
        },
      });

      const slot = createTestTimeSlot();
      const constraint: Constraint = {
        type: 'required_skill',
        field: 'certifications',
        operator: 'contains',
        value: 'RN',
      };

      const assignment: Assignment = {
        requirementId: 'req-1',
        resourceId: resource.id,
        timeSlot: slot,
      };

      const result = validator.validate(resource, slot, [constraint], assignment);
      expect(result).toBe(false);
    });

    it('should validate "in" operator correctly', () => {
      const resource = createTestResource({
        attributes: {
          level: 'senior',
        },
      });

      const slot = createTestTimeSlot();
      const constraint: Constraint = {
        type: 'required_skill',
        field: 'level',
        operator: 'in',
        value: ['senior', 'lead'],
      };

      const assignment: Assignment = {
        requirementId: 'req-1',
        resourceId: resource.id,
        timeSlot: slot,
      };

      const result = validator.validate(resource, slot, [constraint], assignment);
      expect(result).toBe(true);
    });

    it('should handle nested attribute paths', () => {
      const resource = createTestResource({
        attributes: {
          profile: {
            specialization: 'ICU',
          },
        },
      });

      const slot = createTestTimeSlot();
      const constraint: Constraint = {
        type: 'required_skill',
        field: 'profile.specialization',
        operator: 'eq',
        value: 'ICU',
      };

      const assignment: Assignment = {
        requirementId: 'req-1',
        resourceId: resource.id,
        timeSlot: slot,
      };

      const result = validator.validate(resource, slot, [constraint], assignment);
      expect(result).toBe(true);
    });
  });

  describe('availability constraints', () => {
    it('should validate when resource is available', () => {
      const resource = createTestResource({
        attributes: {
          availability: [
            {
              start: new Date('2024-01-15T06:00:00Z'),
              end: new Date('2024-01-15T18:00:00Z'),
            },
          ],
        },
      });

      const slot = createTestTimeSlot({
        start: new Date('2024-01-15T08:00:00Z'),
        end: new Date('2024-01-15T16:00:00Z'),
      });

      const constraint: Constraint = {
        type: 'availability',
      };

      const assignment: Assignment = {
        requirementId: 'req-1',
        resourceId: resource.id,
        timeSlot: slot,
      };

      const result = validator.validate(resource, slot, [constraint], assignment);
      expect(result).toBe(true);
    });

    it('should reject when resource is not available', () => {
      const resource = createTestResource({
        attributes: {
          availability: [
            {
              start: new Date('2024-01-15T18:00:00Z'),
              end: new Date('2024-01-16T06:00:00Z'),
            },
          ],
        },
      });

      const slot = createTestTimeSlot({
        start: new Date('2024-01-15T08:00:00Z'),
        end: new Date('2024-01-15T16:00:00Z'),
      });

      const constraint: Constraint = {
        type: 'availability',
      };

      const assignment: Assignment = {
        requirementId: 'req-1',
        resourceId: resource.id,
        timeSlot: slot,
      };

      const result = validator.validate(resource, slot, [constraint], assignment);
      expect(result).toBe(false);
    });

    it('should pass when no availability is defined', () => {
      const resource = createTestResource({
        attributes: {},
      });

      const slot = createTestTimeSlot();
      const constraint: Constraint = {
        type: 'availability',
      };

      const assignment: Assignment = {
        requirementId: 'req-1',
        resourceId: resource.id,
        timeSlot: slot,
      };

      const result = validator.validate(resource, slot, [constraint], assignment);
      expect(result).toBe(true);
    });
  });

  describe('preference constraints', () => {
    it('should always return true (soft constraint)', () => {
      const resource = createTestResource({
        attributes: {
          shiftPreference: 'night',
        },
      });

      const slot = createTestTimeSlot();
      const constraint: Constraint = {
        type: 'preference',
        field: 'shiftPreference',
        value: 'day', // Different from resource preference
      };

      const assignment: Assignment = {
        requirementId: 'req-1',
        resourceId: resource.id,
        timeSlot: slot,
      };

      const result = validator.validate(resource, slot, [constraint], assignment);
      expect(result).toBe(true); // Soft constraint doesn't block
    });

    it('should calculate preference score correctly', () => {
      const resource = createTestResource({
        attributes: {
          shiftPreference: 'day',
          location: 'Building A',
        },
      });

      const slot = createTestTimeSlot();
      const constraints: Constraint[] = [
        {
          type: 'preference',
          field: 'shiftPreference',
          value: 'day',
        },
        {
          type: 'preference',
          field: 'location',
          value: 'Building A',
        },
      ];

      const score = validator.calculatePreferenceScore(resource, slot, constraints);
      expect(score).toBe(2); // Both preferences match
    });
  });

  describe('custom constraints', () => {
    it('should execute custom validator function', () => {
      const resource = createTestResource({
        attributes: {
          rating: 4.8,
        },
      });

      const slot = createTestTimeSlot();
      const constraint: Constraint = {
        type: 'custom',
        customValidator: (r, s, a) => {
          return r.attributes.rating >= 4.5;
        },
      };

      const assignment: Assignment = {
        requirementId: 'req-1',
        resourceId: resource.id,
        timeSlot: slot,
      };

      const result = validator.validate(resource, slot, [constraint], assignment);
      expect(result).toBe(true);
    });

    it('should reject when custom validator returns false', () => {
      const resource = createTestResource({
        attributes: {
          rating: 3.2,
        },
      });

      const slot = createTestTimeSlot();
      const constraint: Constraint = {
        type: 'custom',
        customValidator: (r, s, a) => {
          return r.attributes.rating >= 4.5;
        },
      };

      const assignment: Assignment = {
        requirementId: 'req-1',
        resourceId: resource.id,
        timeSlot: slot,
      };

      const result = validator.validate(resource, slot, [constraint], assignment);
      expect(result).toBe(false);
    });
  });

  describe('multiple constraints', () => {
    it('should validate all constraints must pass', () => {
      const resource = createTestResource({
        attributes: {
          certifications: ['RN', 'ICU'],
          yearsExperience: 8,
          availability: [
            {
              start: new Date('2024-01-15T06:00:00Z'),
              end: new Date('2024-01-15T18:00:00Z'),
            },
          ],
        },
      });

      const slot = createTestTimeSlot();
      const constraints: Constraint[] = [
        {
          type: 'required_skill',
          field: 'certifications',
          operator: 'contains',
          value: 'RN',
        },
        {
          type: 'required_skill',
          field: 'yearsExperience',
          operator: 'gte',
          value: 5,
        },
        {
          type: 'availability',
        },
      ];

      const assignment: Assignment = {
        requirementId: 'req-1',
        resourceId: resource.id,
        timeSlot: slot,
      };

      const result = validator.validate(resource, slot, constraints, assignment);
      expect(result).toBe(true);
    });

    it('should reject if any constraint fails', () => {
      const resource = createTestResource({
        attributes: {
          certifications: ['RN'],
          yearsExperience: 3, // Fails this constraint
        },
      });

      const slot = createTestTimeSlot();
      const constraints: Constraint[] = [
        {
          type: 'required_skill',
          field: 'certifications',
          operator: 'contains',
          value: 'RN',
        },
        {
          type: 'required_skill',
          field: 'yearsExperience',
          operator: 'gte',
          value: 5,
        },
      ];

      const assignment: Assignment = {
        requirementId: 'req-1',
        resourceId: resource.id,
        timeSlot: slot,
      };

      const result = validator.validate(resource, slot, constraints, assignment);
      expect(result).toBe(false);
    });
  });

  describe('comparison operators', () => {
    it.each([
      ['eq', 5, 5, true],
      ['eq', 5, 6, false],
      ['ne', 5, 6, true],
      ['ne', 5, 5, false],
      ['gt', 6, 5, true],
      ['gt', 5, 5, false],
      ['lt', 4, 5, true],
      ['lt', 5, 5, false],
      ['gte', 5, 5, true],
      ['gte', 6, 5, true],
      ['gte', 4, 5, false],
      ['lte', 5, 5, true],
      ['lte', 4, 5, true],
      ['lte', 6, 5, false],
    ])('should handle %s operator correctly', (operator, resourceValue, constraintValue, expected) => {
      const resource = createTestResource({
        attributes: {
          value: resourceValue,
        },
      });

      const slot = createTestTimeSlot();
      const constraint: Constraint = {
        type: 'required_skill',
        field: 'value',
        operator: operator as any,
        value: constraintValue,
      };

      const assignment: Assignment = {
        requirementId: 'req-1',
        resourceId: resource.id,
        timeSlot: slot,
      };

      const result = validator.validate(resource, slot, [constraint], assignment);
      expect(result).toBe(expected);
    });
  });
});
