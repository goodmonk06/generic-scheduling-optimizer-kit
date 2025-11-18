import type { Resource, Requirement, TimeSlot } from '../../types';

export const createTestResource = (overrides?: Partial<Resource>): Resource => ({
  id: 'test-resource-1',
  name: 'Test Resource',
  type: 'nurse',
  attributes: {
    certifications: ['RN'],
    yearsExperience: 5,
  },
  ...overrides,
});

export const createTestTimeSlot = (overrides?: Partial<TimeSlot>): TimeSlot => ({
  id: 'test-slot-1',
  start: new Date('2024-01-15T08:00:00Z'),
  end: new Date('2024-01-15T16:00:00Z'),
  meta: {},
  ...overrides,
});

export const createTestRequirement = (overrides?: Partial<Requirement>): Requirement => ({
  id: 'test-req-1',
  resourceType: 'nurse',
  count: 1,
  timeWindow: {
    start: new Date('2024-01-15T08:00:00Z'),
    end: new Date('2024-01-15T16:00:00Z'),
  },
  constraints: [],
  priority: 5,
  ...overrides,
});

// Complex test scenarios
export const hospitalScenario = {
  resources: [
    createTestResource({
      id: 'nurse-alice',
      name: 'Alice Johnson',
      type: 'nurse',
      attributes: {
        certifications: ['RN', 'ICU'],
        yearsExperience: 8,
        shiftPreference: 'day',
        availability: [
          {
            start: new Date('2024-01-15T06:00:00Z'),
            end: new Date('2024-01-15T18:00:00Z'),
          },
        ],
      },
    }),
    createTestResource({
      id: 'nurse-bob',
      name: 'Bob Smith',
      type: 'nurse',
      attributes: {
        certifications: ['RN', 'ER'],
        yearsExperience: 5,
        shiftPreference: 'night',
        availability: [
          {
            start: new Date('2024-01-15T18:00:00Z'),
            end: new Date('2024-01-16T06:00:00Z'),
          },
        ],
      },
    }),
    createTestResource({
      id: 'nurse-carol',
      name: 'Carol White',
      type: 'nurse',
      attributes: {
        certifications: ['RN', 'Pediatrics'],
        yearsExperience: 12,
        shiftPreference: 'day',
        availability: [
          {
            start: new Date('2024-01-15T06:00:00Z'),
            end: new Date('2024-01-15T18:00:00Z'),
          },
        ],
      },
    }),
  ],
  requirements: [
    createTestRequirement({
      id: 'day-shift',
      resourceType: 'nurse',
      count: 2,
      timeWindow: {
        start: new Date('2024-01-15T06:00:00Z'),
        end: new Date('2024-01-15T18:00:00Z'),
      },
      constraints: [
        {
          type: 'required_skill' as const,
          field: 'certifications',
          operator: 'contains' as const,
          value: 'RN',
        },
        {
          type: 'availability' as const,
        },
        {
          type: 'preference' as const,
          field: 'shiftPreference',
          value: 'day',
        },
      ],
      priority: 10,
    }),
    createTestRequirement({
      id: 'night-shift',
      resourceType: 'nurse',
      count: 1,
      timeWindow: {
        start: new Date('2024-01-15T18:00:00Z'),
        end: new Date('2024-01-16T06:00:00Z'),
      },
      constraints: [
        {
          type: 'required_skill' as const,
          field: 'certifications',
          operator: 'contains' as const,
          value: 'RN',
        },
        {
          type: 'availability' as const,
        },
      ],
      priority: 9,
    }),
  ],
};

export const conflictScenario = {
  resources: [
    createTestResource({
      id: 'resource-1',
      name: 'Resource 1',
      type: 'worker',
      attributes: {},
    }),
  ],
  requirements: [
    createTestRequirement({
      id: 'req-1',
      resourceType: 'worker',
      count: 1,
      timeWindow: {
        start: new Date('2024-01-15T08:00:00Z'),
        end: new Date('2024-01-15T12:00:00Z'),
      },
      priority: 10,
    }),
    createTestRequirement({
      id: 'req-2',
      resourceType: 'worker',
      count: 1,
      timeWindow: {
        start: new Date('2024-01-15T10:00:00Z'),
        end: new Date('2024-01-15T14:00:00Z'),
      },
      priority: 5,
    }),
  ],
};
