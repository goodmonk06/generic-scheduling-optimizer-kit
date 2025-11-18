# Quick Start Guide

Get up and running with Generic Scheduling Optimizer Kit in 5 minutes!

## Option 1: Docker (Recommended for Testing)

The fastest way to try out GSOK:

```bash
# Clone and navigate to the repository
cd generic-scheduling-optimizer-kit

# Start everything with Docker Compose
docker-compose up -d

# Wait ~30 seconds for services to start, then open:
# http://localhost:3000
```

That's it! The application is now running with:
- Frontend at http://localhost:3000
- Backend API at http://localhost:3001
- PostgreSQL database

### Load Sample Data

```bash
# Connect to the backend container
docker exec -it gsok-backend sh

# Run seed script
npm run seed
```

Now you'll see a sample hospital shift scheduling scenario in the UI!

## Option 2: Local Development

For development with hot reloading:

### 1. Install Dependencies

```bash
npm install
```

### 2. Start PostgreSQL

```bash
# Using Docker
make docker-dev

# Or use your own PostgreSQL instance
# Update packages/backend/.env with your DATABASE_URL
```

### 3. Setup Database

```bash
# Copy environment file
cp packages/backend/.env.example packages/backend/.env

# Run migrations
make migrate

# Load sample data
make seed
```

### 4. Start Development Servers

```bash
# Start both frontend and backend
make dev

# Or start separately:
make dev-backend   # http://localhost:3001
make dev-frontend  # http://localhost:3000
```

## First Steps

### 1. View Sample Scenario

1. Navigate to http://localhost:3000
2. Click "View Scenarios"
3. Open "Hospital ER - Week of Jan 15, 2024"
4. Click "Run Optimizer" to generate a schedule

### 2. Create Your Own Scenario

1. Add resources at http://localhost:3000/resources
2. Create a scenario at http://localhost:3000/scenarios/new
3. Add requirements (what you need, when, with what constraints)
4. Run the optimizer
5. View the schedule in the calendar

## Using the Optimizer Programmatically

```typescript
import { createOptimizer } from '@gsok/optimizer';

const optimizer = createOptimizer();

const schedule = await optimizer.optimize({
  resources: [
    {
      id: '1',
      name: 'Alice',
      type: 'nurse',
      attributes: { skills: ['ICU'] }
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

## API Examples

### Create a Resource

```bash
curl -X POST http://localhost:3001/api/resources \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "type": "engineer",
    "attributes": {
      "skills": ["React", "Node.js"],
      "yearsExperience": 5
    }
  }'
```

### Run Optimization

```bash
# First, get a scenario ID from http://localhost:3001/api/scenarios

curl -X POST http://localhost:3001/api/scenarios/{SCENARIO_ID}/optimize \
  -H "Content-Type: application/json" \
  -d '{
    "config": {
      "allowPartialSolutions": true,
      "timeout": 30000
    }
  }'
```

## Makefile Commands

The project includes a Makefile for convenience:

```bash
make help          # Show all available commands
make install       # Install dependencies
make dev           # Start dev servers
make build         # Build all packages
make docker-up     # Start with Docker
make migrate       # Run database migrations
make seed          # Load sample data
make setup         # Complete setup (install + db + seed)
```

## Next Steps

- Read the [full README](README.md) for detailed documentation
- Check out [constraint types](README.md#constraint-types) to understand validation
- Learn how to [adapt to your domain](README.md#adapting-to-your-domain)
- Explore the [API reference](packages/backend/README.md)
- Try the [optimizer examples](packages/optimizer/examples/)

## Troubleshooting

### Port Already in Use

```bash
# Kill process on port 3000 or 3001
lsof -i :3000
kill -9 <PID>
```

### Database Connection Failed

```bash
# Restart PostgreSQL
make docker-dev

# Check logs
docker-compose -f docker-compose.dev.yml logs postgres
```

### Frontend Build Errors

```bash
# Clear .next and rebuild
rm -rf packages/frontend/.next
cd packages/frontend
npm run build
```

## Need Help?

- Check the [README](README.md)
- Review [backend API docs](packages/backend/README.md)
- Look at [optimizer package docs](packages/optimizer/README.md)
- Create an issue on GitHub

Happy scheduling! 🎉
