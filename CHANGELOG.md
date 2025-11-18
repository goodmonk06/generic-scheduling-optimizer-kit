# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-15

### Added

#### Core Features
- Complete scheduling optimizer kit with modular architecture
- Standalone optimizer package (`@gsok/optimizer`) with heuristic scheduling algorithm
- RESTful API backend with Fastify and PostgreSQL
- Interactive Next.js frontend with calendar visualization
- Docker and Docker Compose support for easy deployment

#### Optimizer Package
- Resource, TimeSlot, and Constraint type definitions
- Constraint validator supporting multiple constraint types
- Heuristic scheduler with priority-based greedy algorithm
- Support for hard and soft constraints
- Customizable optimization configuration (timeout, iterations, etc.)
- Pluggable architecture for custom optimization algorithms

#### Backend API
- Full CRUD operations for Resources
- Scenario management with requirements
- Requirement management with constraints
- Optimization endpoint with configurable parameters
- Solution history and versioning
- Prisma ORM with PostgreSQL
- CORS support for frontend integration
- Health check endpoint

#### Frontend Application
- Home page with feature overview
- Resource management interface
- Scenario creation wizard
- Requirement definition forms
- Interactive calendar view with React Big Calendar
- Solution comparison and analysis
- Responsive design with Tailwind CSS

#### Data Model
- Resource: Flexible entity with custom attributes
- TimeSlot: Time window definitions
- SchedulingScenario: Container for requirements
- ScenarioRequirement: Specific scheduling needs with constraints
- ScenarioSolution: Optimized schedules with scoring

#### Constraint Types
- `required_skill`: Enforce specific resource attributes
- `availability`: Check resource availability windows
- `max_hours`: Limit resource utilization
- `preference`: Soft constraints for scoring
- `custom`: User-defined validation functions

#### Development Experience
- Monorepo structure with npm workspaces
- TypeScript throughout the stack
- Hot reload for development
- Comprehensive README documentation
- Example code and usage guides
- Makefile for common operations
- Seed data for hospital shift scheduling scenario

#### Deployment
- Production-ready Dockerfiles
- Docker Compose orchestration
- Environment variable configuration
- Database migration support
- Standalone Next.js build

### Sample Use Cases
- Hospital staff shift scheduling
- Meeting room booking
- Equipment scheduling
- Classroom scheduling
- General resource allocation

### Documentation
- Main README with quick start guide
- Package-specific READMEs for optimizer and backend
- API reference documentation
- Constraint type explanations
- Domain adaptation guide
- Integration examples (Node.js, Python)
- Troubleshooting guide

### Examples
- Basic optimizer usage example
- Hospital staff scheduling scenario
- Sample seed data with realistic constraints

## [Unreleased]

### Planned Features
- Integration with constraint-optimization-engine-core
- Advanced algorithms (genetic, simulated annealing)
- Multi-objective optimization
- Conflict resolution UI
- Schedule comparison tools
- Export to iCal/CSV
- Real-time collaboration
- Mobile app
- GraphQL API
- WebSocket support for real-time updates
- Advanced constraint validation UI
- Resource group management
- Recurring schedule templates
- Conflict detection and resolution suggestions
- Performance metrics and analytics
- Email notifications
- Role-based access control
- Audit logging
