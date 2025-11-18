# @gsok/backend

RESTful API service for Generic Scheduling Optimizer Kit.

This package provides a Fastify-based API server with PostgreSQL persistence for managing resources, scenarios, requirements, and optimization solutions.

## Features

- Full CRUD operations for resources and scenarios
- Requirement management per scenario
- Optimization endpoint with configurable parameters
- Solution history and comparison
- PostgreSQL with Prisma ORM
- CORS support for frontend integration

## Installation

```bash
cd packages/backend
npm install
```

## Setup

1. **Configure Database**

Create a `.env` file:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/gsok?schema=public
PORT=3001
HOST=0.0.0.0
CORS_ORIGIN=http://localhost:3000
```

2. **Run Migrations**

```bash
npm run prisma:migrate
```

3. **Seed Sample Data** (Optional)

```bash
npm run seed
```

4. **Start Server**

```bash
# Development with hot reload
npm run dev

# Production
npm run build
npm start
```

## API Endpoints

### Resources

#### List Resources
```
GET /api/resources?type={resourceType}
```

Response:
```json
[
  {
    "id": "uuid",
    "name": "Alice Johnson",
    "type": "nurse",
    "attributes": {
      "certifications": ["RN", "ICU"],
      "yearsExperience": 8
    },
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
]
```

#### Create Resource
```
POST /api/resources
Content-Type: application/json

{
  "name": "Dr. Smith",
  "type": "doctor",
  "attributes": {
    "specialty": "Emergency Medicine",
    "yearsExperience": 10
  }
}
```

#### Update Resource
```
PUT /api/resources/:id
Content-Type: application/json

{
  "name": "Dr. Smith (Updated)",
  "attributes": { ... }
}
```

#### Delete Resource
```
DELETE /api/resources/:id
```

#### Bulk Create Resources
```
POST /api/resources/bulk
Content-Type: application/json

[
  { "name": "Resource 1", "type": "nurse", "attributes": {...} },
  { "name": "Resource 2", "type": "nurse", "attributes": {...} }
]
```

### Scenarios

#### List Scenarios
```
GET /api/scenarios
```

Response includes requirement and solution counts.

#### Get Scenario Details
```
GET /api/scenarios/:id
```

Returns scenario with all requirements and recent solutions.

#### Create Scenario
```
POST /api/scenarios
Content-Type: application/json

{
  "name": "Hospital ER - Week of Jan 15",
  "description": "Emergency department staffing for busy week"
}
```

#### Update Scenario
```
PUT /api/scenarios/:id
Content-Type: application/json

{
  "name": "Updated Name",
  "description": "Updated description"
}
```

#### Delete Scenario
```
DELETE /api/scenarios/:id
```

This will cascade delete all requirements and solutions.

### Requirements

#### Add Requirement
```
POST /api/scenarios/:id/requirements
Content-Type: application/json

{
  "resourceType": "nurse",
  "count": 2,
  "priority": 10,
  "timeWindow": {
    "start": "2024-01-15T06:00:00Z",
    "end": "2024-01-15T18:00:00Z",
    "durationMinutes": 720
  },
  "constraints": [
    {
      "type": "required_skill",
      "field": "certifications",
      "operator": "contains",
      "value": "RN"
    }
  ]
}
```

#### Update Requirement
```
PUT /api/scenarios/:id/requirements/:requirementId
Content-Type: application/json

{
  "count": 3,
  "priority": 9
}
```

#### Delete Requirement
```
DELETE /api/scenarios/:id/requirements/:requirementId
```

### Optimization

#### Run Optimization
```
POST /api/scenarios/:id/optimize
Content-Type: application/json

{
  "resourceIds": ["id1", "id2"], // Optional: limit to specific resources
  "config": {
    "maxIterations": 1000,
    "timeout": 30000,
    "allowPartialSolutions": true,
    "preferenceWeight": 1.0
  }
}
```

Response:
```json
{
  "id": "solution-uuid",
  "scenarioId": "scenario-uuid",
  "solution": {
    "assignments": [
      {
        "requirementId": "req-id",
        "resourceId": "resource-id",
        "timeSlot": {
          "id": "slot-id",
          "start": "2024-01-15T06:00:00Z",
          "end": "2024-01-15T18:00:00Z"
        }
      }
    ],
    "score": 150,
    "unmetRequirements": []
  },
  "score": 150,
  "createdAt": "2024-01-15T10:30:00Z"
}
```

#### List Solutions
```
GET /api/scenarios/:id/solutions?limit=10
```

Returns solutions ordered by creation date (newest first).

#### Get Specific Solution
```
GET /api/scenarios/:id/solutions/:solutionId
```

### Health Check
```
GET /health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:00:00Z"
}
```

## Database Schema

### Resource
- `id` (UUID, primary key)
- `name` (string)
- `type` (string, indexed)
- `attributesJson` (JSON)
- `createdAt`, `updatedAt` (timestamps)

### TimeSlot
- `id` (UUID, primary key)
- `start`, `end` (DateTime, indexed)
- `metaJson` (JSON)
- `createdAt`, `updatedAt` (timestamps)

### SchedulingScenario
- `id` (UUID, primary key)
- `name` (string)
- `description` (string, optional)
- `createdAt`, `updatedAt` (timestamps)

### ScenarioRequirement
- `id` (UUID, primary key)
- `scenarioId` (UUID, foreign key, indexed)
- `resourceType` (string, indexed)
- `count` (integer)
- `timeWindowJson` (JSON)
- `constraintJson` (JSON)
- `priority` (integer, default: 1)
- `createdAt`, `updatedAt` (timestamps)

### ScenarioSolution
- `id` (UUID, primary key)
- `scenarioId` (UUID, foreign key, indexed)
- `solutionJson` (JSON) - complete schedule
- `score` (float)
- `createdAt` (timestamp, indexed)

## Integration Examples

### Node.js Client

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api'
});

// Create a scenario
const scenario = await api.post('/scenarios', {
  name: 'My Scenario',
  description: 'Test scenario'
});

// Add requirement
await api.post(`/scenarios/${scenario.data.id}/requirements`, {
  resourceType: 'nurse',
  count: 2,
  priority: 10,
  timeWindow: {
    start: '2024-01-15T06:00:00Z',
    end: '2024-01-15T18:00:00Z'
  },
  constraints: []
});

// Run optimization
const solution = await api.post(`/scenarios/${scenario.data.id}/optimize`, {
  config: { allowPartialSolutions: true }
});

console.log('Solution:', solution.data);
```

### Python Client

```python
import requests

BASE_URL = 'http://localhost:3001/api'

# Create scenario
scenario = requests.post(f'{BASE_URL}/scenarios', json={
    'name': 'My Scenario',
    'description': 'Test scenario'
}).json()

# Add requirement
requests.post(f'{BASE_URL}/scenarios/{scenario["id"]}/requirements', json={
    'resourceType': 'nurse',
    'count': 2,
    'priority': 10,
    'timeWindow': {
        'start': '2024-01-15T06:00:00Z',
        'end': '2024-01-15T18:00:00Z'
    },
    'constraints': []
})

# Run optimization
solution = requests.post(
    f'{BASE_URL}/scenarios/{scenario["id"]}/optimize',
    json={'config': {'allowPartialSolutions': True}}
).json()

print('Solution:', solution)
```

## Development

### Database Migrations

```bash
# Create new migration
npx prisma migrate dev --name migration_name

# Apply migrations (production)
npx prisma migrate deploy

# Open Prisma Studio (database GUI)
npm run prisma:studio
```

### Testing

```bash
# Run tests (if configured)
npm test
```

## Deployment

### Docker

```bash
# Build image
docker build -t gsok-backend -f packages/backend/Dockerfile .

# Run container
docker run -p 3001:3001 \
  -e DATABASE_URL=postgresql://... \
  gsok-backend
```

### Docker Compose

See root `docker-compose.yml` for complete setup with PostgreSQL.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | - | PostgreSQL connection string (required) |
| `PORT` | `3001` | Server port |
| `HOST` | `0.0.0.0` | Server host |
| `CORS_ORIGIN` | `http://localhost:3000` | Allowed CORS origin |
| `NODE_ENV` | `development` | Environment mode |
| `LOG_LEVEL` | `info` | Logging level |

## Error Handling

The API returns standard HTTP status codes:

- `200` - Success
- `201` - Created
- `204` - No Content (successful delete)
- `400` - Bad Request (validation error)
- `404` - Not Found
- `500` - Internal Server Error

Error response format:
```json
{
  "error": "Error Type",
  "message": "Detailed error message",
  "details": { ... } // For validation errors
}
```

## License

MIT
