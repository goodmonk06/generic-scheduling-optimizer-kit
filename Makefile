.PHONY: help install dev build clean docker-up docker-down seed migrate test

help: ## Show this help message
	@echo "Generic Scheduling Optimizer Kit - Available Commands:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'

install: ## Install all dependencies
	@echo "📦 Installing dependencies..."
	npm install

dev: ## Start development servers (backend + frontend)
	@echo "🚀 Starting development servers..."
	npm run dev

dev-backend: ## Start backend only
	@echo "🚀 Starting backend..."
	npm run dev:backend

dev-frontend: ## Start frontend only
	@echo "🚀 Starting frontend..."
	npm run dev:frontend

build: ## Build all packages
	@echo "🔨 Building all packages..."
	npm run build

clean: ## Clean build artifacts and node_modules
	@echo "🧹 Cleaning..."
	rm -rf node_modules
	rm -rf packages/*/node_modules
	rm -rf packages/*/dist
	rm -rf packages/frontend/.next

docker-up: ## Start all services with Docker Compose
	@echo "🐳 Starting Docker services..."
	docker-compose up -d
	@echo "✅ Services started:"
	@echo "   - Frontend: http://localhost:3000"
	@echo "   - Backend:  http://localhost:3001"
	@echo "   - Database: localhost:5432"

docker-down: ## Stop all Docker services
	@echo "🐳 Stopping Docker services..."
	docker-compose down

docker-dev: ## Start PostgreSQL only for local development
	@echo "🐳 Starting PostgreSQL..."
	docker-compose -f docker-compose.dev.yml up -d

docker-logs: ## View Docker logs
	docker-compose logs -f

migrate: ## Run database migrations
	@echo "🗄️  Running migrations..."
	cd packages/backend && npm run prisma:migrate

migrate-deploy: ## Deploy migrations (production)
	@echo "🗄️  Deploying migrations..."
	cd packages/backend && npx prisma migrate deploy

seed: ## Seed database with sample data
	@echo "🌱 Seeding database..."
	cd packages/backend && npm run seed

prisma-studio: ## Open Prisma Studio
	@echo "🎨 Opening Prisma Studio..."
	cd packages/backend && npm run prisma:studio

test: ## Run tests
	@echo "🧪 Running tests..."
	npm test

setup: install docker-dev ## Complete setup (install + start db)
	@echo "⏳ Waiting for database..."
	@sleep 3
	@make migrate
	@make seed
	@echo ""
	@echo "✅ Setup complete! Run 'make dev' to start development servers."

reset-db: ## Reset database (destructive!)
	@echo "⚠️  This will delete all data!"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker-compose -f docker-compose.dev.yml down -v; \
		docker-compose -f docker-compose.dev.yml up -d; \
		sleep 3; \
		make migrate; \
		make seed; \
		echo "✅ Database reset complete"; \
	fi
