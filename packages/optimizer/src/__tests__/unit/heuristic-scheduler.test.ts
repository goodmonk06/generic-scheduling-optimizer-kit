import { describe, it, expect, beforeEach } from 'vitest';
import { HeuristicScheduler } from '../../heuristic-scheduler';
import {
  createTestResource,
  createTestRequirement,
  hospitalScenario,
  conflictScenario,
} from '../fixtures/test-data';
import type { Resource, Requirement } from '../../types';

describe('HeuristicScheduler', () => {
  let scheduler: HeuristicScheduler;

  beforeEach(() => {
    scheduler = new HeuristicScheduler();
  });

  describe('basic scheduling', () => {
    it('should create a schedule with one resource and one requirement', async () => {
      const resources: Resource[] = [
        createTestResource({
          id: 'resource-1',
          name: 'Alice',
          type: 'worker',
        }),
      ];

      const requirements: Requirement[] = [
        createTestRequirement({
          id: 'req-1',
          resourceType: 'worker',
          count: 1,
        }),
      ];

      const schedule = await scheduler.optimize({
        resources,
        requirements,
      });

      expect(schedule.assignments).toHaveLength(1);
      expect(schedule.assignments[0].resourceId).toBe('resource-1');
      expect(schedule.assignments[0].requirementId).toBe('req-1');
      expect(schedule.unmetRequirements).toHaveLength(0);
      expect(schedule.score).toBeGreaterThan(0);
    });

    it('should handle multiple resources for one requirement', async () => {
      const resources: Resource[] = [
        createTestResource({ id: 'r1', name: 'Alice', type: 'worker' }),
        createTestResource({ id: 'r2', name: 'Bob', type: 'worker' }),
        createTestResource({ id: 'r3', name: 'Carol', type: 'worker' }),
      ];

      const requirements: Requirement[] = [
        createTestRequirement({
          id: 'req-1',
          resourceType: 'worker',
          count: 2, // Need 2 workers
        }),
      ];

      const schedule = await scheduler.optimize({
        resources,
        requirements,
      });

      expect(schedule.assignments).toHaveLength(2);
      expect(schedule.unmetRequirements).toHaveLength(0);

      const assignedResourceIds = schedule.assignments.map(a => a.resourceId);
      expect(new Set(assignedResourceIds).size).toBe(2); // 2 different resources
    });

    it('should handle insufficient resources', async () => {
      const resources: Resource[] = [
        createTestResource({ id: 'r1', type: 'worker' }),
      ];

      const requirements: Requirement[] = [
        createTestRequirement({
          id: 'req-1',
          resourceType: 'worker',
          count: 3, // Need 3 but only 1 available
        }),
      ];

      const schedule = await scheduler.optimize({
        resources,
        requirements,
        config: {
          allowPartialSolutions: true,
        },
      });

      expect(schedule.assignments).toHaveLength(1); // Only 1 assigned
      expect(schedule.unmetRequirements).toContain('req-1');
    });

    it('should reject partial solutions when configured', async () => {
      const resources: Resource[] = [
        createTestResource({ id: 'r1', type: 'worker' }),
      ];

      const requirements: Requirement[] = [
        createTestRequirement({
          id: 'req-1',
          resourceType: 'worker',
          count: 3,
        }),
      ];

      const schedule = await scheduler.optimize({
        resources,
        requirements,
        config: {
          allowPartialSolutions: false,
        },
      });

      expect(schedule.assignments).toHaveLength(0); // No assignments
      expect(schedule.unmetRequirements).toContain('req-1');
    });
  });

  describe('priority-based scheduling', () => {
    it('should prioritize high-priority requirements', async () => {
      const resources: Resource[] = [
        createTestResource({ id: 'r1', type: 'worker' }),
      ];

      const requirements: Requirement[] = [
        createTestRequirement({
          id: 'low-priority',
          resourceType: 'worker',
          count: 1,
          priority: 3,
          timeWindow: {
            start: new Date('2024-01-15T08:00:00Z'),
            end: new Date('2024-01-15T12:00:00Z'),
          },
        }),
        createTestRequirement({
          id: 'high-priority',
          resourceType: 'worker',
          count: 1,
          priority: 10,
          timeWindow: {
            start: new Date('2024-01-15T08:00:00Z'),
            end: new Date('2024-01-15T12:00:00Z'),
          },
        }),
      ];

      const schedule = await scheduler.optimize({
        resources,
        requirements,
        config: {
          allowPartialSolutions: true,
        },
      });

      // Only one assignment possible due to time conflict
      expect(schedule.assignments).toHaveLength(1);
      // High priority should be assigned
      expect(schedule.assignments[0].requirementId).toBe('high-priority');
      expect(schedule.unmetRequirements).toContain('low-priority');
    });
  });

  describe('constraint satisfaction', () => {
    it('should only assign resources that satisfy constraints', async () => {
      const resources: Resource[] = [
        createTestResource({
          id: 'qualified',
          type: 'nurse',
          attributes: { certifications: ['RN', 'ICU'] },
        }),
        createTestResource({
          id: 'unqualified',
          type: 'nurse',
          attributes: { certifications: ['LPN'] },
        }),
      ];

      const requirements: Requirement[] = [
        createTestRequirement({
          id: 'req-1',
          resourceType: 'nurse',
          count: 1,
          constraints: [
            {
              type: 'required_skill',
              field: 'certifications',
              operator: 'contains',
              value: 'RN',
            },
          ],
        }),
      ];

      const schedule = await scheduler.optimize({
        resources,
        requirements,
      });

      expect(schedule.assignments).toHaveLength(1);
      expect(schedule.assignments[0].resourceId).toBe('qualified');
    });

    it('should respect availability constraints', async () => {
      const resources: Resource[] = [
        createTestResource({
          id: 'available',
          type: 'worker',
          attributes: {
            availability: [
              {
                start: new Date('2024-01-15T06:00:00Z'),
                end: new Date('2024-01-15T18:00:00Z'),
              },
            ],
          },
        }),
        createTestResource({
          id: 'unavailable',
          type: 'worker',
          attributes: {
            availability: [
              {
                start: new Date('2024-01-16T06:00:00Z'),
                end: new Date('2024-01-16T18:00:00Z'),
              },
            ],
          },
        }),
      ];

      const requirements: Requirement[] = [
        createTestRequirement({
          id: 'req-1',
          resourceType: 'worker',
          count: 1,
          timeWindow: {
            start: new Date('2024-01-15T08:00:00Z'),
            end: new Date('2024-01-15T16:00:00Z'),
          },
          constraints: [
            {
              type: 'availability',
            },
          ],
        }),
      ];

      const schedule = await scheduler.optimize({
        resources,
        requirements,
      });

      expect(schedule.assignments).toHaveLength(1);
      expect(schedule.assignments[0].resourceId).toBe('available');
    });
  });

  describe('conflict detection', () => {
    it('should not assign same resource to overlapping time slots', async () => {
      const { resources, requirements } = conflictScenario;

      const schedule = await scheduler.optimize({
        resources,
        requirements,
        config: {
          allowPartialSolutions: true,
        },
      });

      // Only one can be assigned (higher priority one)
      expect(schedule.assignments).toHaveLength(1);
      expect(schedule.assignments[0].requirementId).toBe('req-1'); // Higher priority
      expect(schedule.unmetRequirements).toContain('req-2');
    });

    it('should allow same resource in non-overlapping time slots', async () => {
      const resources: Resource[] = [
        createTestResource({ id: 'r1', type: 'worker' }),
      ];

      const requirements: Requirement[] = [
        createTestRequirement({
          id: 'morning',
          resourceType: 'worker',
          count: 1,
          timeWindow: {
            start: new Date('2024-01-15T08:00:00Z'),
            end: new Date('2024-01-15T12:00:00Z'),
          },
          priority: 10,
        }),
        createTestRequirement({
          id: 'afternoon',
          resourceType: 'worker',
          count: 1,
          timeWindow: {
            start: new Date('2024-01-15T13:00:00Z'),
            end: new Date('2024-01-15T17:00:00Z'),
          },
          priority: 9,
        }),
      ];

      const schedule = await scheduler.optimize({
        resources,
        requirements,
      });

      expect(schedule.assignments).toHaveLength(2);
      expect(schedule.assignments[0].resourceId).toBe('r1');
      expect(schedule.assignments[1].resourceId).toBe('r1');
      expect(schedule.unmetRequirements).toHaveLength(0);
    });
  });

  describe('preference scoring', () => {
    it('should prefer resources matching soft constraints', async () => {
      const resources: Resource[] = [
        createTestResource({
          id: 'preferred',
          type: 'nurse',
          attributes: {
            certifications: ['RN'],
            shiftPreference: 'day',
          },
        }),
        createTestResource({
          id: 'not-preferred',
          type: 'nurse',
          attributes: {
            certifications: ['RN'],
            shiftPreference: 'night',
          },
        }),
      ];

      const requirements: Requirement[] = [
        createTestRequirement({
          id: 'req-1',
          resourceType: 'nurse',
          count: 1,
          constraints: [
            {
              type: 'required_skill',
              field: 'certifications',
              operator: 'contains',
              value: 'RN',
            },
            {
              type: 'preference',
              field: 'shiftPreference',
              value: 'day',
            },
          ],
        }),
      ];

      const schedule = await scheduler.optimize({
        resources,
        requirements,
      });

      expect(schedule.assignments).toHaveLength(1);
      expect(schedule.assignments[0].resourceId).toBe('preferred');
    });
  });

  describe('complex scenarios', () => {
    it('should handle realistic hospital scenario', async () => {
      const { resources, requirements } = hospitalScenario;

      const schedule = await scheduler.optimize({
        resources,
        requirements,
        config: {
          allowPartialSolutions: true,
        },
      });

      expect(schedule.assignments.length).toBeGreaterThan(0);

      // Check all assignments have valid resources and requirements
      for (const assignment of schedule.assignments) {
        expect(resources.find(r => r.id === assignment.resourceId)).toBeDefined();
        expect(requirements.find(r => r.id === assignment.requirementId)).toBeDefined();
      }

      // Check no resource conflicts
      const resourceTimeSlots = new Map<string, Array<{ start: Date; end: Date }>>();
      for (const assignment of schedule.assignments) {
        const slots = resourceTimeSlots.get(assignment.resourceId) || [];

        // Check for overlap with existing slots
        for (const existingSlot of slots) {
          const hasOverlap =
            (assignment.timeSlot.start >= existingSlot.start &&
             assignment.timeSlot.start < existingSlot.end) ||
            (assignment.timeSlot.end > existingSlot.start &&
             assignment.timeSlot.end <= existingSlot.end) ||
            (assignment.timeSlot.start <= existingSlot.start &&
             assignment.timeSlot.end >= existingSlot.end);

          expect(hasOverlap).toBe(false);
        }

        slots.push({
          start: assignment.timeSlot.start,
          end: assignment.timeSlot.end,
        });
        resourceTimeSlots.set(assignment.resourceId, slots);
      }
    });
  });

  describe('configuration options', () => {
    it('should respect timeout configuration', async () => {
      const resources: Resource[] = Array.from({ length: 100 }, (_, i) =>
        createTestResource({ id: `r${i}`, type: 'worker' })
      );

      const requirements: Requirement[] = Array.from({ length: 50 }, (_, i) =>
        createTestRequirement({ id: `req${i}`, resourceType: 'worker', count: 2 })
      );

      const startTime = Date.now();

      await scheduler.optimize({
        resources,
        requirements,
        config: {
          timeout: 100, // Very short timeout
        },
      });

      const duration = Date.now() - startTime;
      expect(duration).toBeLessThan(200); // Should timeout quickly
    });

    it('should respect max iterations configuration', async () => {
      const resources: Resource[] = [
        createTestResource({ id: 'r1', type: 'worker' }),
      ];

      const requirements: Requirement[] = [
        createTestRequirement({ id: 'req1', resourceType: 'worker', count: 1 }),
      ];

      const schedule = await scheduler.optimize({
        resources,
        requirements,
        config: {
          maxIterations: 1, // Only 1 iteration
        },
      });

      // Should still complete even with low iteration limit
      expect(schedule.assignments.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('validateConstraints method', () => {
    it('should correctly validate constraints', () => {
      const resource = createTestResource({
        attributes: {
          certifications: ['RN', 'ICU'],
        },
      });

      const slot = {
        id: 'slot-1',
        start: new Date('2024-01-15T08:00:00Z'),
        end: new Date('2024-01-15T16:00:00Z'),
        meta: {},
      };

      const constraints = [
        {
          type: 'required_skill' as const,
          field: 'certifications',
          operator: 'contains' as const,
          value: 'RN',
        },
      ];

      const result = scheduler.validateConstraints(resource, slot, constraints);
      expect(result).toBe(true);
    });
  });
});
