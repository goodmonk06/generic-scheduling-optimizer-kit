FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

# Copy workspace and package files
COPY package.json package-lock.json* ./
COPY packages/backend/package.json ./packages/backend/
COPY packages/optimizer/package.json ./packages/optimizer/

# Install dependencies
RUN npm ci

# Build optimizer
FROM base AS optimizer-builder
WORKDIR /app
COPY packages/optimizer ./packages/optimizer
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages/optimizer/node_modules ./packages/optimizer/node_modules
RUN cd packages/optimizer && npm run build

# Build backend
FROM base AS backend-builder
WORKDIR /app
COPY packages/backend ./packages/backend
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages/backend/node_modules ./packages/backend/node_modules
COPY --from=optimizer-builder /app/packages/optimizer/dist ./packages/optimizer/dist
COPY --from=optimizer-builder /app/packages/optimizer/package.json ./packages/optimizer/
RUN cd packages/backend && npm run prisma:generate && npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 fastify

# Copy built application
COPY --from=backend-builder --chown=fastify:nodejs /app/packages/backend/dist ./dist
COPY --from=backend-builder --chown=fastify:nodejs /app/packages/backend/node_modules ./node_modules
COPY --from=backend-builder --chown=fastify:nodejs /app/packages/backend/prisma ./prisma
COPY --from=backend-builder --chown=fastify:nodejs /app/packages/backend/package.json ./
COPY --from=optimizer-builder --chown=fastify:nodejs /app/packages/optimizer/dist ./node_modules/@gsok/optimizer/dist
COPY --from=optimizer-builder --chown=fastify:nodejs /app/packages/optimizer/package.json ./node_modules/@gsok/optimizer/

USER fastify

EXPOSE 3001

ENV PORT=3001
ENV HOST=0.0.0.0

CMD ["node", "dist/index.js"]
