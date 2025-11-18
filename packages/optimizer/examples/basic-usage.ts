/**
 * Basic usage example for @gsok/optimizer
 *
 * This example demonstrates how to use the optimizer for a simple
 * staff scheduling scenario.
 */

import { createOptimizer } from '../src';
import type { Resource, Requirement } from '../src';

async function main() {
  console.log('🚀 Generic Scheduling Optimizer - Basic Example\n');

  // Step 1: Define resources (staff members)
  const resources: Resource[] = [
    {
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
    },
    {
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
    },
    {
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
    },
  ];

  console.log(`📋 Defined ${resources.length} resources:`);
  resources.forEach((r) => {
    console.log(`  - ${r.name} (${r.type}): ${r.attributes.certifications.join(', ')}`);
  });
  console.log();

  // Step 2: Define requirements
  const requirements: Requirement[] = [
    {
      id: 'day-shift',
      resourceType: 'nurse',
      count: 2,
      timeWindow: {
        start: new Date('2024-01-15T06:00:00Z'),
        end: new Date('2024-01-15T18:00:00Z'),
      },
      constraints: [
        {
          type: 'required_skill',
          field: 'certifications',
          operator: 'contains',
          value: 'RN',
        },
        {
          type: 'availability',
        },
        {
          type: 'preference',
          field: 'shiftPreference',
          value: 'day',
        },
      ],
      priority: 10,
    },
    {
      id: 'night-shift',
      resourceType: 'nurse',
      count: 1,
      timeWindow: {
        start: new Date('2024-01-15T18:00:00Z'),
        end: new Date('2024-01-16T06:00:00Z'),
      },
      constraints: [
        {
          type: 'required_skill',
          field: 'certifications',
          operator: 'contains',
          value: 'RN',
        },
        {
          type: 'availability',
        },
      ],
      priority: 9,
    },
  ];

  console.log(`📝 Defined ${requirements.length} requirements:`);
  requirements.forEach((req) => {
    console.log(
      `  - ${req.id}: ${req.count}x ${req.resourceType} (priority: ${req.priority})`
    );
  });
  console.log();

  // Step 3: Create optimizer and run optimization
  console.log('⚡ Running optimization...\n');

  const optimizer = createOptimizer();

  const schedule = await optimizer.optimize({
    resources,
    requirements,
    config: {
      allowPartialSolutions: true,
      timeout: 10000,
      maxIterations: 1000,
    },
  });

  // Step 4: Display results
  console.log('✅ Optimization complete!\n');
  console.log(`📊 Results:`);
  console.log(`   - Total Assignments: ${schedule.assignments.length}`);
  console.log(`   - Score: ${schedule.score}`);
  console.log(`   - Unmet Requirements: ${schedule.unmetRequirements.length}`);
  console.log();

  if (schedule.assignments.length > 0) {
    console.log('📅 Schedule:\n');
    schedule.assignments.forEach((assignment, idx) => {
      const resource = resources.find((r) => r.id === assignment.resourceId);
      const requirement = requirements.find((r) => r.id === assignment.requirementId);

      console.log(`${idx + 1}. ${resource?.name || 'Unknown'}`);
      console.log(`   Requirement: ${requirement?.id || 'Unknown'}`);
      console.log(`   Time: ${assignment.timeSlot.start} to ${assignment.timeSlot.end}`);
      console.log();
    });
  }

  if (schedule.unmetRequirements.length > 0) {
    console.log('⚠️  Unmet Requirements:');
    schedule.unmetRequirements.forEach((reqId) => {
      const req = requirements.find((r) => r.id === reqId);
      console.log(`   - ${req?.id || reqId}`);
    });
  }

  console.log('🎉 Example complete!');
}

// Run the example
main().catch((error) => {
  console.error('❌ Error:', error);
  process.exit(1);
});
