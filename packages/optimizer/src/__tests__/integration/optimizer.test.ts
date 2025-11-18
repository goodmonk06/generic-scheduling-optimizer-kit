import { describe, it, expect } from 'vitest';
import { createOptimizer } from '../../index';
import { hospitalScenario } from '../fixtures/test-data';

describe('Optimizer Integration Tests', () => {
  describe('createOptimizer factory', () => {
    it('should create a working optimizer instance', async () => {
      const optimizer = createOptimizer();

      expect(optimizer).toBeDefined();
      expect(typeof optimizer.optimize).toBe('function');
      expect(typeof optimizer.validateConstraints).toBe('function');
    });

    it('should optimize a complete scenario end-to-end', async () => {
      const optimizer = createOptimizer();
      const { resources, requirements } = hospitalScenario;

      const schedule = await optimizer.optimize({
        resources,
        requirements,
        config: {
          allowPartialSolutions: true,
          timeout: 30000,
        },
      });

      // Should have created assignments
      expect(schedule.assignments.length).toBeGreaterThan(0);

      // All assignments should reference valid resources
      for (const assignment of schedule.assignments) {
        const resource = resources.find(r => r.id === assignment.resourceId);
        expect(resource).toBeDefined();
      }

      // All assignments should reference valid requirements
      for (const assignment of schedule.assignments) {
        const requirement = requirements.find(r => r.id === assignment.requirementId);
        expect(requirement).toBeDefined();
      }

      // Score should be calculated
      expect(schedule.score).toBeGreaterThan(0);

      // unmetRequirements should be an array
      expect(Array.isArray(schedule.unmetRequirements)).toBe(true);
    });

    it('should handle edge case: no resources', async () => {
      const optimizer = createOptimizer();

      const schedule = await optimizer.optimize({
        resources: [],
        requirements: hospitalScenario.requirements,
        config: {
          allowPartialSolutions: true,
        },
      });

      expect(schedule.assignments).toHaveLength(0);
      expect(schedule.unmetRequirements.length).toBe(hospitalScenario.requirements.length);
      expect(schedule.score).toBeLessThanOrEqual(0);
    });

    it('should handle edge case: no requirements', async () => {
      const optimizer = createOptimizer();

      const schedule = await optimizer.optimize({
        resources: hospitalScenario.resources,
        requirements: [],
      });

      expect(schedule.assignments).toHaveLength(0);
      expect(schedule.unmetRequirements).toHaveLength(0);
      expect(schedule.score).toBeGreaterThanOrEqual(0);
    });

    it('should handle edge case: mismatched resource types', async () => {
      const optimizer = createOptimizer();

      const schedule = await optimizer.optimize({
        resources: [
          {
            id: 'wrong-type',
            name: 'Wrong Type Resource',
            type: 'doctor',
            attributes: {},
          },
        ],
        requirements: [
          {
            id: 'req-1',
            resourceType: 'nurse', // Looking for nurse, but only doctor available
            count: 1,
            timeWindow: {
              start: new Date('2024-01-15T08:00:00Z'),
              end: new Date('2024-01-15T16:00:00Z'),
            },
            constraints: [],
            priority: 5,
          },
        ],
      });

      expect(schedule.assignments).toHaveLength(0);
      expect(schedule.unmetRequirements).toContain('req-1');
    });
  });

  describe('real-world scenarios', () => {
    it('should handle multi-day scheduling', async () => {
      const optimizer = createOptimizer();

      const resources = [
        {
          id: 'worker-1',
          name: 'Alice',
          type: 'staff',
          attributes: {
            availability: [
              { start: new Date('2024-01-15T00:00:00Z'), end: new Date('2024-01-17T23:59:59Z') },
            ],
          },
        },
        {
          id: 'worker-2',
          name: 'Bob',
          type: 'staff',
          attributes: {
            availability: [
              { start: new Date('2024-01-15T00:00:00Z'), end: new Date('2024-01-17T23:59:59Z') },
            ],
          },
        },
      ];

      const requirements = [
        {
          id: 'day-1-morning',
          resourceType: 'staff',
          count: 1,
          timeWindow: {
            start: new Date('2024-01-15T08:00:00Z'),
            end: new Date('2024-01-15T12:00:00Z'),
          },
          constraints: [{ type: 'availability' as const }],
          priority: 10,
        },
        {
          id: 'day-1-afternoon',
          resourceType: 'staff',
          count: 1,
          timeWindow: {
            start: new Date('2024-01-15T13:00:00Z'),
            end: new Date('2024-01-15T17:00:00Z'),
          },
          constraints: [{ type: 'availability' as const }],
          priority: 10,
        },
        {
          id: 'day-2-morning',
          resourceType: 'staff',
          count: 1,
          timeWindow: {
            start: new Date('2024-01-16T08:00:00Z'),
            end: new Date('2024-01-16T12:00:00Z'),
          },
          constraints: [{ type: 'availability' as const }],
          priority: 10,
        },
      ];

      const schedule = await optimizer.optimize({
        resources,
        requirements,
      });

      expect(schedule.assignments).toHaveLength(3);
      expect(schedule.unmetRequirements).toHaveLength(0);
    });

    it('should handle resource pooling with different skill levels', async () => {
      const optimizer = createOptimizer();

      const resources = [
        {
          id: 'senior-1',
          name: 'Senior Dev 1',
          type: 'developer',
          attributes: {
            level: 'senior',
            skills: ['React', 'Node', 'TypeScript', 'AWS'],
          },
        },
        {
          id: 'mid-1',
          name: 'Mid Dev 1',
          type: 'developer',
          attributes: {
            level: 'mid',
            skills: ['React', 'Node'],
          },
        },
        {
          id: 'junior-1',
          name: 'Junior Dev 1',
          type: 'developer',
          attributes: {
            level: 'junior',
            skills: ['React'],
          },
        },
      ];

      const requirements = [
        {
          id: 'complex-task',
          resourceType: 'developer',
          count: 1,
          timeWindow: {
            start: new Date('2024-01-15T08:00:00Z'),
            end: new Date('2024-01-15T17:00:00Z'),
          },
          constraints: [
            {
              type: 'required_skill' as const,
              field: 'level',
              operator: 'in' as const,
              value: ['senior', 'lead'],
            },
            {
              type: 'required_skill' as const,
              field: 'skills',
              operator: 'contains' as const,
              value: 'AWS',
            },
          ],
          priority: 10,
        },
        {
          id: 'simple-task',
          resourceType: 'developer',
          count: 1,
          timeWindow: {
            start: new Date('2024-01-15T08:00:00Z'),
            end: new Date('2024-01-15T17:00:00Z'),
          },
          constraints: [
            {
              type: 'required_skill' as const,
              field: 'skills',
              operator: 'contains' as const,
              value: 'React',
            },
          ],
          priority: 5,
        },
      ];

      const schedule = await optimizer.optimize({
        resources,
        requirements,
      });

      expect(schedule.assignments).toHaveLength(2);

      // Complex task should go to senior
      const complexAssignment = schedule.assignments.find(a => a.requirementId === 'complex-task');
      expect(complexAssignment?.resourceId).toBe('senior-1');

      // Simple task should go to one of the remaining devs
      const simpleAssignment = schedule.assignments.find(a => a.requirementId === 'simple-task');
      expect(['mid-1', 'junior-1']).toContain(simpleAssignment?.resourceId);
    });

    it('should optimize for maximum utilization', async () => {
      const optimizer = createOptimizer();

      const resources = Array.from({ length: 5 }, (_, i) => ({
        id: `resource-${i}`,
        name: `Resource ${i}`,
        type: 'worker',
        attributes: {},
      }));

      const requirements = Array.from({ length: 10 }, (_, i) => ({
        id: `req-${i}`,
        resourceType: 'worker',
        count: 1,
        timeWindow: {
          start: new Date(`2024-01-15T${8 + (i % 8)}:00:00Z`),
          end: new Date(`2024-01-15T${9 + (i % 8)}:00:00Z`),
        },
        constraints: [],
        priority: 10 - i, // Varying priorities
      }));

      const schedule = await optimizer.optimize({
        resources,
        requirements,
        config: {
          allowPartialSolutions: true,
        },
      });

      // Should assign as many as possible
      expect(schedule.assignments.length).toBeGreaterThan(0);
      expect(schedule.assignments.length).toBeLessThanOrEqual(10);

      // Each resource should have non-overlapping assignments
      const resourceAssignments = new Map<string, typeof schedule.assignments>();
      for (const assignment of schedule.assignments) {
        const existing = resourceAssignments.get(assignment.resourceId) || [];
        resourceAssignments.set(assignment.resourceId, [...existing, assignment]);
      }

      for (const [resourceId, assignments] of resourceAssignments) {
        for (let i = 0; i < assignments.length; i++) {
          for (let j = i + 1; j < assignments.length; j++) {
            const a = assignments[i];
            const b = assignments[j];

            const overlaps =
              (a.timeSlot.start >= b.timeSlot.start && a.timeSlot.start < b.timeSlot.end) ||
              (a.timeSlot.end > b.timeSlot.start && a.timeSlot.end <= b.timeSlot.end) ||
              (a.timeSlot.start <= b.timeSlot.start && a.timeSlot.end >= b.timeSlot.end);

            expect(overlaps).toBe(false);
          }
        }
      }
    });
  });

  describe('existing assignments', () => {
    it('should respect existing assignments and not create conflicts', async () => {
      const optimizer = createOptimizer();

      const resources = [
        {
          id: 'r1',
          name: 'Resource 1',
          type: 'worker',
          attributes: {},
        },
      ];

      const requirements = [
        {
          id: 'new-req',
          resourceType: 'worker',
          count: 1,
          timeWindow: {
            start: new Date('2024-01-15T10:00:00Z'),
            end: new Date('2024-01-15T12:00:00Z'),
          },
          constraints: [],
          priority: 10,
        },
      ];

      const existingAssignments = [
        {
          requirementId: 'existing-req',
          resourceId: 'r1',
          timeSlot: {
            id: 'existing-slot',
            start: new Date('2024-01-15T09:00:00Z'),
            end: new Date('2024-01-15T11:00:00Z'), // Overlaps with new req
            meta: {},
          },
        },
      ];

      const schedule = await optimizer.optimize({
        resources,
        requirements,
        existingAssignments,
        config: {
          allowPartialSolutions: true,
        },
      });

      // New requirement should not be satisfied due to conflict
      expect(schedule.unmetRequirements).toContain('new-req');
    });
  });
});
