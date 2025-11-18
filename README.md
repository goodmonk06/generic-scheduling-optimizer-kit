# Generic Scheduling Optimizer Kit (GSOK)

A flexible, extensible scheduling optimizer that helps you define resources, time slots, and constraints, then automatically generates optimized schedules using a heuristic scheduling engine.

## Features

- **Resource Management**: Define resources (people, rooms, assets) with custom attributes
- **Scenario Planning**: Create scheduling scenarios with specific requirements and constraints
- **Smart Optimization**: Built-in heuristic scheduler that respects constraints and priorities
- **Visual Calendar**: Interactive calendar view to visualize and analyze schedules
- **RESTful API**: Full-featured backend API for integration with other systems
- **Extensible**: Modular design allows for custom optimization algorithms
- **Docker Support**: Easy deployment with Docker Compose

## Architecture

The project is organized as a monorepo with three main packages:

```
generic-scheduling-optimizer-kit/
├── packages/
│   ├── optimizer/      # Core scheduling engine (can be used standalone)
│   ├── backend/        # Fastify API server
│   └── frontend/       # Next.js web application
├── docker-compose.yml  # Production deployment
└── docker-compose.dev.yml  # Development setup
```

## Technology Stack

- **Backend**: Node.js, Fastify, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Optimizer**: Pure TypeScript with pluggable algorithm support
- **Deployment**: Docker, Docker Compose

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- PostgreSQL 16+ (or use Docker Compose)
- Docker and Docker Compose (optional, for containerized deployment)

### Quick Start with Docker

The easiest way to get started is using Docker Compose:

```bash
# Clone the repository
git clone <your-repo-url>
cd generic-scheduling-optimizer-kit

# Start all services (PostgreSQL, Backend, Frontend)
docker-compose up -d

# Wait for services to start, then access:
# - Frontend: http://localhost:3000
# - Backend API: http://localhost:3001
# - API Health: http://localhost:3001/health
```

### Local Development Setup

For development with hot reloading:

#### 1. Install Dependencies

```bash
# Install all workspace dependencies
npm install
```

#### 2. Set Up Database

```bash
# Start PostgreSQL with Docker (or use your own instance)
docker-compose -f docker-compose.dev.yml up -d

# Copy environment file
cp packages/backend/.env.example packages/backend/.env

# Edit .env if needed, then run migrations
cd packages/backend
npm run prisma:migrate
```

#### 3. Seed Sample Data

```bash
# Load sample hospital shift scenario
npm run seed
```

This will create:
- 5 nurses with different skills and availability
- 2 doctors with specialties
- 3 examination rooms
- 1 scheduling scenario with 5 requirements

#### 4. Start Development Servers

```bash
# From the root directory, start both backend and frontend
npm run dev

# Or start them separately:
npm run dev:backend   # Backend on http://localhost:3001
npm run dev:frontend  # Frontend on http://localhost:3000
```

## Usage Guide

### 1. Define Resources

Resources represent the entities you want to schedule (people, rooms, equipment, etc.).

**Via UI:**
1. Navigate to http://localhost:3000/resources
2. Click "Add Resource"
3. Fill in name, type, and attributes (as JSON)

**Via API:**
```bash
curl -X POST http://localhost:3001/api/resources \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Smith",
    "type": "doctor",
    "attributes": {
      "specialty": "Emergency Medicine",
      "yearsExperience": 10,
      "availability": [
        {
          "start": "2024-01-15T08:00:00Z",
          "end": "2024-01-15T20:00:00Z"
        }
      ]
    }
  }'
```

### 2. Create a Scenario

Scenarios group related scheduling requirements together.

**Via UI:**
1. Navigate to http://localhost:3000/scenarios
2. Click "Create Scenario"
3. Enter name and description

**Via API:**
```bash
curl -X POST http://localhost:3001/api/scenarios \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Hospital ER - Week of Jan 15",
    "description": "Emergency department staffing"
  }'
```

### 3. Add Requirements

Requirements specify what resources you need, when, and with what constraints.

**Via UI:**
1. Open a scenario
2. Click "Add Requirement"
3. Specify resource type, count, time window, and constraints

**Via API:**
```bash
curl -X POST http://localhost:3001/api/scenarios/{scenarioId}/requirements \
  -H "Content-Type: application/json" \
  -d '{
    "resourceType": "nurse",
    "count": 2,
    "priority": 10,
    "timeWindow": {
      "start": "2024-01-15T06:00:00Z",
      "end": "2024-01-15T18:00:00Z"
    },
    "constraints": [
      {
        "type": "required_skill",
        "field": "certifications",
        "operator": "contains",
        "value": "RN"
      }
    ]
  }'
```

### 4. Run Optimization

Generate an optimized schedule that satisfies your requirements.

**Via UI:**
1. Open a scenario with requirements
2. Click "Run Optimizer"
3. View the generated schedule in the calendar

**Via API:**
```bash
curl -X POST http://localhost:3001/api/scenarios/{scenarioId}/optimize \
  -H "Content-Type: application/json" \
  -d '{
    "config": {
      "allowPartialSolutions": true,
      "timeout": 30000
    }
  }'
```

### 5. View Schedule

The calendar view shows all assignments with color-coding by requirement.

## Constraint Types

The optimizer supports various constraint types:

| Type | Description | Example |
|------|-------------|---------|
| `required_skill` | Resource must have a specific skill/attribute | Must have "RN" certification |
| `availability` | Resource must be available during the time slot | Checks resource's availability windows |
| `max_hours` | Limit total hours for a resource | Max 40 hours per week |
| `preference` | Soft constraint that affects scoring | Prefer day shift workers |
| `custom` | Custom validation function | Any custom logic |

### Constraint Example

```json
{
  "type": "required_skill",
  "field": "certifications",
  "operator": "contains",
  "value": "ICU"
}
```

## API Reference

### Resources

- `GET /api/resources` - List all resources
- `GET /api/resources/:id` - Get resource by ID
- `POST /api/resources` - Create resource
- `PUT /api/resources/:id` - Update resource
- `DELETE /api/resources/:id` - Delete resource
- `POST /api/resources/bulk` - Bulk create resources

### Scenarios

- `GET /api/scenarios` - List all scenarios
- `GET /api/scenarios/:id` - Get scenario by ID
- `POST /api/scenarios` - Create scenario
- `PUT /api/scenarios/:id` - Update scenario
- `DELETE /api/scenarios/:id` - Delete scenario

### Requirements

- `POST /api/scenarios/:id/requirements` - Add requirement
- `PUT /api/scenarios/:id/requirements/:reqId` - Update requirement
- `DELETE /api/scenarios/:id/requirements/:reqId` - Delete requirement

### Optimization

- `POST /api/scenarios/:id/optimize` - Run optimizer
- `GET /api/scenarios/:id/solutions` - List solutions
- `GET /api/scenarios/:id/solutions/:solutionId` - Get specific solution

## Using as a Library

The optimizer can be used independently in your own Node.js applications:

```bash
npm install @gsok/optimizer
```

```typescript
import { createOptimizer } from '@gsok/optimizer';

const optimizer = createOptimizer();

const schedule = await optimizer.optimize({
  resources: [
    {
      id: '1',
      name: 'Alice',
      type: 'nurse',
      attributes: { certifications: ['RN', 'ICU'] }
    }
  ],
  requirements: [
    {
      id: 'req1',
      resourceType: 'nurse',
      count: 1,
      timeWindow: {
        start: new Date('2024-01-15T06:00:00Z'),
        end: new Date('2024-01-15T18:00:00Z')
      },
      constraints: [],
      priority: 10
    }
  ]
});

console.log('Schedule:', schedule);
```

## Customizing the Optimizer

You can implement your own optimization algorithm by implementing the `OptimizerEngine` interface:

```typescript
import { OptimizerEngine, OptimizationInput, Schedule } from '@gsok/optimizer';

class MyCustomOptimizer implements OptimizerEngine {
  async optimize(input: OptimizationInput): Promise<Schedule> {
    // Your custom optimization logic here
    return {
      assignments: [],
      score: 0,
      unmetRequirements: []
    };
  }

  validateConstraints(resource, slot, constraints) {
    // Your validation logic
    return true;
  }
}
```

## Adapting to Your Domain

The kit is designed to be domain-agnostic. Here's how to adapt it for different use cases:

### Staff Shift Scheduling
Already included as the sample data! Just customize resource attributes like skills, availability, and shift preferences.

### Meeting Room Booking
```javascript
resources = [
  { name: 'Conference Room A', type: 'room', attributes: { capacity: 12, equipment: ['projector', 'whiteboard'] } }
]
```

### Equipment Scheduling
```javascript
resources = [
  { name: 'Forklift #3', type: 'equipment', attributes: { maxLoad: 2000, certRequired: 'FL-2' } }
]
```

### Classroom Scheduling
```javascript
resources = [
  { name: 'Prof. Johnson', type: 'instructor', attributes: { subjects: ['Math', 'Physics'], maxHoursPerWeek: 20 } }
]
```

## Development

### Project Structure

```
packages/
├── optimizer/
│   ├── src/
│   │   ├── types.ts                 # Type definitions
│   │   ├── constraint-validator.ts  # Constraint checking
│   │   ├── heuristic-scheduler.ts   # Main algorithm
│   │   └── index.ts                 # Public API
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── routes/                  # API endpoints
│   │   ├── prisma.ts                # Database client
│   │   ├── seed.ts                  # Sample data
│   │   └── index.ts                 # Server entry
│   ├── prisma/
│   │   └── schema.prisma            # Database schema
│   └── package.json
└── frontend/
    ├── src/
    │   ├── app/                     # Next.js pages
    │   ├── components/              # React components
    │   ├── lib/                     # Utilities
    │   └── types/                   # TypeScript types
    └── package.json
```

### Building

```bash
# Build all packages
npm run build

# Build specific package
npm run build:backend
npm run build:frontend
```

### Database Migrations

```bash
# Create a new migration
cd packages/backend
npx prisma migrate dev --name your_migration_name

# Apply migrations in production
npx prisma migrate deploy
```

## Deployment

### Production with Docker

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Environment Variables

**Backend** (`packages/backend/.env`):
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/gsok?schema=public
PORT=3001
HOST=0.0.0.0
CORS_ORIGIN=http://localhost:3000
```

**Frontend** (`packages/frontend/.env`):
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker-compose -f docker-compose.dev.yml ps

# View PostgreSQL logs
docker-compose -f docker-compose.dev.yml logs postgres

# Reset database
docker-compose -f docker-compose.dev.yml down -v
docker-compose -f docker-compose.dev.yml up -d
```

### Port Already in Use

```bash
# Find process using port 3001
lsof -i :3001

# Kill the process
kill -9 <PID>
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this in your own projects!

## Future Enhancements

- [ ] Integration with constraint-optimization-engine-core
- [ ] Advanced algorithms (genetic, simulated annealing)
- [ ] Multi-objective optimization
- [ ] Conflict resolution UI
- [ ] Schedule comparison tools
- [ ] Export to iCal/CSV
- [ ] Real-time collaboration
- [ ] Mobile app

## Support

For issues and questions:
- Create an issue on GitHub
- Check existing documentation
- Review the sample seed data for examples

---

Built with ❤️ using TypeScript, Fastify, Next.js, and Prisma
