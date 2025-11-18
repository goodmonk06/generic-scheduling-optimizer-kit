import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.scenarioSolution.deleteMany();
  await prisma.scenarioRequirement.deleteMany();
  await prisma.schedulingScenario.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.timeSlot.deleteMany();

  console.log('✨ Cleared existing data');

  // Create sample resources - Nurses for a hospital
  const nurses = await prisma.resource.createMany({
    data: [
      {
        name: 'Alice Johnson',
        type: 'nurse',
        attributesJson: {
          certifications: ['RN', 'ICU'],
          yearsExperience: 8,
          shiftPreference: 'day',
          maxHoursPerWeek: 40,
          availability: [
            {
              start: '2024-01-15T06:00:00Z',
              end: '2024-01-15T18:00:00Z',
            },
            {
              start: '2024-01-16T06:00:00Z',
              end: '2024-01-16T18:00:00Z',
            },
            {
              start: '2024-01-17T06:00:00Z',
              end: '2024-01-17T18:00:00Z',
            },
          ],
        },
      },
      {
        name: 'Bob Smith',
        type: 'nurse',
        attributesJson: {
          certifications: ['RN', 'ER'],
          yearsExperience: 5,
          shiftPreference: 'night',
          maxHoursPerWeek: 36,
          availability: [
            {
              start: '2024-01-15T18:00:00Z',
              end: '2024-01-16T06:00:00Z',
            },
            {
              start: '2024-01-16T18:00:00Z',
              end: '2024-01-17T06:00:00Z',
            },
          ],
        },
      },
      {
        name: 'Carol White',
        type: 'nurse',
        attributesJson: {
          certifications: ['RN', 'Pediatrics'],
          yearsExperience: 12,
          shiftPreference: 'day',
          maxHoursPerWeek: 40,
          availability: [
            {
              start: '2024-01-15T06:00:00Z',
              end: '2024-01-15T18:00:00Z',
            },
            {
              start: '2024-01-16T06:00:00Z',
              end: '2024-01-16T18:00:00Z',
            },
            {
              start: '2024-01-18T06:00:00Z',
              end: '2024-01-18T18:00:00Z',
            },
          ],
        },
      },
      {
        name: 'David Brown',
        type: 'nurse',
        attributesJson: {
          certifications: ['RN'],
          yearsExperience: 3,
          shiftPreference: 'evening',
          maxHoursPerWeek: 32,
          availability: [
            {
              start: '2024-01-15T14:00:00Z',
              end: '2024-01-15T22:00:00Z',
            },
            {
              start: '2024-01-17T14:00:00Z',
              end: '2024-01-17T22:00:00Z',
            },
          ],
        },
      },
      {
        name: 'Eva Martinez',
        type: 'nurse',
        attributesJson: {
          certifications: ['RN', 'ICU', 'CCRN'],
          yearsExperience: 15,
          shiftPreference: 'day',
          maxHoursPerWeek: 40,
          availability: [
            {
              start: '2024-01-15T06:00:00Z',
              end: '2024-01-15T18:00:00Z',
            },
            {
              start: '2024-01-16T06:00:00Z',
              end: '2024-01-16T18:00:00Z',
            },
            {
              start: '2024-01-17T06:00:00Z',
              end: '2024-01-17T18:00:00Z',
            },
            {
              start: '2024-01-18T06:00:00Z',
              end: '2024-01-18T18:00:00Z',
            },
          ],
        },
      },
    ],
  });

  console.log(`✅ Created ${nurses.count} nurses`);

  // Create doctors
  const doctors = await prisma.resource.createMany({
    data: [
      {
        name: 'Dr. Sarah Lee',
        type: 'doctor',
        attributesJson: {
          specialty: 'Emergency Medicine',
          yearsExperience: 10,
          availability: [
            {
              start: '2024-01-15T08:00:00Z',
              end: '2024-01-15T20:00:00Z',
            },
            {
              start: '2024-01-17T08:00:00Z',
              end: '2024-01-17T20:00:00Z',
            },
          ],
        },
      },
      {
        name: 'Dr. Michael Chen',
        type: 'doctor',
        attributesJson: {
          specialty: 'Internal Medicine',
          yearsExperience: 7,
          availability: [
            {
              start: '2024-01-16T08:00:00Z',
              end: '2024-01-16T20:00:00Z',
            },
            {
              start: '2024-01-18T08:00:00Z',
              end: '2024-01-18T20:00:00Z',
            },
          ],
        },
      },
    ],
  });

  console.log(`✅ Created ${doctors.count} doctors`);

  // Create examination rooms
  const rooms = await prisma.resource.createMany({
    data: [
      {
        name: 'Exam Room 1',
        type: 'room',
        attributesJson: {
          capacity: 2,
          equipment: ['ECG', 'BP Monitor', 'Oxygen'],
          floor: 2,
        },
      },
      {
        name: 'Exam Room 2',
        type: 'room',
        attributesJson: {
          capacity: 2,
          equipment: ['X-Ray', 'BP Monitor'],
          floor: 2,
        },
      },
      {
        name: 'ICU Room 1',
        type: 'room',
        attributesJson: {
          capacity: 1,
          equipment: ['Ventilator', 'ECG', 'BP Monitor', 'Defibrillator'],
          floor: 3,
        },
      },
    ],
  });

  console.log(`✅ Created ${rooms.count} rooms`);

  // Create a scheduling scenario
  const scenario = await prisma.schedulingScenario.create({
    data: {
      name: 'Hospital ER - Week of Jan 15, 2024',
      description:
        'Emergency department staffing for a busy week. Need to ensure adequate coverage for day and night shifts with appropriate skill mix.',
    },
  });

  console.log(`✅ Created scenario: ${scenario.name}`);

  // Create requirements for the scenario
  const requirements = await prisma.scenarioRequirement.createMany({
    data: [
      {
        scenarioId: scenario.id,
        resourceType: 'nurse',
        count: 2,
        priority: 10,
        timeWindowJson: {
          start: '2024-01-15T06:00:00Z',
          end: '2024-01-15T18:00:00Z',
          durationMinutes: 720,
        },
        constraintJson: [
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
      },
      {
        scenarioId: scenario.id,
        resourceType: 'nurse',
        count: 1,
        priority: 9,
        timeWindowJson: {
          start: '2024-01-15T18:00:00Z',
          end: '2024-01-16T06:00:00Z',
          durationMinutes: 720,
        },
        constraintJson: [
          {
            type: 'required_skill',
            field: 'certifications',
            operator: 'contains',
            value: 'RN',
          },
          {
            type: 'preference',
            field: 'shiftPreference',
            value: 'night',
          },
        ],
      },
      {
        scenarioId: scenario.id,
        resourceType: 'nurse',
        count: 2,
        priority: 10,
        timeWindowJson: {
          start: '2024-01-16T06:00:00Z',
          end: '2024-01-16T18:00:00Z',
          durationMinutes: 720,
        },
        constraintJson: [
          {
            type: 'required_skill',
            field: 'certifications',
            operator: 'contains',
            value: 'RN',
          },
        ],
      },
      {
        scenarioId: scenario.id,
        resourceType: 'nurse',
        count: 1,
        priority: 8,
        timeWindowJson: {
          start: '2024-01-17T06:00:00Z',
          end: '2024-01-17T18:00:00Z',
          durationMinutes: 720,
        },
        constraintJson: [
          {
            type: 'required_skill',
            field: 'certifications',
            operator: 'contains',
            value: 'ICU',
          },
        ],
      },
      {
        scenarioId: scenario.id,
        resourceType: 'doctor',
        count: 1,
        priority: 10,
        timeWindowJson: {
          start: '2024-01-15T08:00:00Z',
          end: '2024-01-15T20:00:00Z',
          durationMinutes: 720,
        },
        constraintJson: [],
      },
    ],
  });

  console.log(`✅ Created ${requirements.count} requirements`);

  console.log('\n🎉 Seeding completed successfully!');
  console.log(`\n📋 Summary:`);
  console.log(`   - Scenario ID: ${scenario.id}`);
  console.log(`   - You can now run the optimizer on this scenario`);
  console.log(`\n💡 Try this:`);
  console.log(`   curl -X POST http://localhost:3001/api/scenarios/${scenario.id}/optimize`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
