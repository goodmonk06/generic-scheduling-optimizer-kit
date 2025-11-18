# @gsok/optimizer

Core scheduling optimization engine for Generic Scheduling Optimizer Kit.

This package provides a flexible, constraint-based scheduling optimizer that can be used standalone or as part of the full GSOK system.

## Installation

```bash
npm install @gsok/optimizer
```

## Quick Start

```typescript
import { createOptimizer } from '@gsok/optimizer';

const optimizer = createOptimizer();

// Define your resources
const resources = [
  {
    id: 'nurse-1',
    name: 'Alice Johnson',
    type: 'nurse',
    attributes: {
      certifications: ['RN', 'ICU'],
      yearsExperience: 8,
      availability: [
        {
          start: new Date('2024-01-15T06:00:00Z'),
          end: new Date('2024-01-15T18:00:00Z')
        }
      ]
    }
  },
  {
    id: 'nurse-2',
    name: 'Bob Smith',
    type: 'nurse',
    attributes: {
      certifications: ['RN', 'ER'],
      yearsExperience: 5
    }
  }
];

// Define your requirements
const requirements = [
  {
    id: 'req-1',
    resourceType: 'nurse',
    count: 2,
    timeWindow: {
      start: new Date('2024-01-15T06:00:00Z'),
      end: new Date('2024-01-15T18:00:00Z')
    },
    constraints: [
      {
        type: 'required_skill',
        field: 'certifications',
        operator: 'contains',
        value: 'RN'
      }
    ],
    priority: 10
  }
];

// Run optimization
const schedule = await optimizer.optimize({
  resources,
  requirements,
  config: {
    allowPartialSolutions: true,
    timeout: 30000
  }
});

console.log('Assignments:', schedule.assignments);
console.log('Score:', schedule.score);
console.log('Unmet Requirements:', schedule.unmetRequirements);
```

## Core Concepts

### Resources

Resources represent the entities you want to schedule (people, rooms, equipment, etc.):

```typescript
interface Resource {
  id: string;
  name: string;
  type: string; // 'nurse', 'doctor', 'room', etc.
  attributes: Record<string, any>; // Custom attributes
}
```

### Requirements

Requirements specify what resources you need, when, and with what constraints:

```typescript
interface Requirement {
  id: string;
  resourceType: string;
  count: number; // How many resources needed
  timeWindow: {
    start: Date;
    end: Date;
    durationMinutes?: number;
  };
  constraints: Constraint[];
  priority?: number; // Higher = more important
}
```

### Constraints

Constraints define rules that resources must satisfy:

```typescript
interface Constraint {
  type: 'required_skill' | 'max_hours' | 'availability' | 'preference' | 'custom';
  field?: string;
  operator?: 'eq' | 'ne' | 'gt' | 'lt' | 'gte' | 'lte' | 'in' | 'contains';
  value?: any;
  customValidator?: (resource: Resource, slot: TimeSlot, assignment: Assignment) => boolean;
}
```

## Constraint Types

### Required Skill

Ensures a resource has a specific skill or attribute:

```typescript
{
  type: 'required_skill',
  field: 'certifications',
  operator: 'contains',
  value: 'ICU'
}
```

### Availability

Checks if a resource is available during the time slot:

```typescript
{
  type: 'availability'
}
// Resource must have availability windows defined in attributes.availability
```

### Preference

Soft constraint that affects scoring but doesn't block assignment:

```typescript
{
  type: 'preference',
  field: 'shiftPreference',
  value: 'day'
}
```

### Custom

Use a custom validation function:

```typescript
{
  type: 'custom',
  customValidator: (resource, slot, assignment) => {
    // Your custom logic
    return resource.attributes.rating >= 4.5;
  }
}
```

## Configuration Options

```typescript
interface OptimizationConfig {
  maxIterations?: number; // Default: 1000
  timeout?: number; // milliseconds, Default: 30000
  allowPartialSolutions?: boolean; // Default: true
  preferenceWeight?: number; // Default: 1.0
}
```

## Custom Optimizer

Implement your own optimization algorithm:

```typescript
import { OptimizerEngine, OptimizationInput, Schedule } from '@gsok/optimizer';

class GeneticOptimizer implements OptimizerEngine {
  async optimize(input: OptimizationInput): Promise<Schedule> {
    // Your genetic algorithm implementation
    return {
      assignments: [],
      score: 0,
      unmetRequirements: []
    };
  }

  validateConstraints(resource, slot, constraints) {
    // Constraint validation logic
    return true;
  }
}

// Use your custom optimizer
const optimizer = new GeneticOptimizer();
const schedule = await optimizer.optimize(input);
```

## Examples

### Staff Shift Scheduling

```typescript
const schedule = await optimizer.optimize({
  resources: staffMembers,
  requirements: [
    {
      id: 'morning-shift',
      resourceType: 'nurse',
      count: 3,
      timeWindow: {
        start: new Date('2024-01-15T06:00:00Z'),
        end: new Date('2024-01-15T14:00:00Z')
      },
      constraints: [
        { type: 'required_skill', field: 'license', value: 'RN' },
        { type: 'preference', field: 'shiftPreference', value: 'morning' }
      ],
      priority: 10
    }
  ]
});
```

### Meeting Room Booking

```typescript
const schedule = await optimizer.optimize({
  resources: conferenceRooms,
  requirements: [
    {
      id: 'exec-meeting',
      resourceType: 'room',
      count: 1,
      timeWindow: {
        start: new Date('2024-01-15T14:00:00Z'),
        end: new Date('2024-01-15T16:00:00Z')
      },
      constraints: [
        { type: 'required_skill', field: 'capacity', operator: 'gte', value: 20 },
        { type: 'required_skill', field: 'equipment', operator: 'contains', value: 'projector' }
      ],
      priority: 9
    }
  ]
});
```

### Equipment Scheduling

```typescript
const schedule = await optimizer.optimize({
  resources: forklifts,
  requirements: [
    {
      id: 'warehouse-task-1',
      resourceType: 'forklift',
      count: 2,
      timeWindow: {
        start: new Date('2024-01-15T08:00:00Z'),
        end: new Date('2024-01-15T12:00:00Z')
      },
      constraints: [
        { type: 'required_skill', field: 'maxLoad', operator: 'gte', value: 2000 },
        { type: 'availability' }
      ],
      priority: 8
    }
  ]
});
```

## Algorithm

The default `HeuristicScheduler` uses a greedy algorithm:

1. Sort requirements by priority (highest first)
2. For each requirement:
   - Find resources that match the type
   - Filter by hard constraints
   - Score remaining resources by soft constraints (preferences)
   - Assign top-scoring resources without conflicts
3. Calculate overall schedule score

The algorithm is fast and produces good results for most use cases. For more complex scenarios, you can implement custom algorithms using the `OptimizerEngine` interface.

## API Reference

See the main package types at `src/types.ts` for complete API documentation.

## License

MIT
