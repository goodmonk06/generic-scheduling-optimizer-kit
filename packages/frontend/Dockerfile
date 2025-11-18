FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy workspace and package files
COPY package.json package-lock.json* ./
COPY packages/frontend/package.json ./packages/frontend/
COPY packages/optimizer/package.json ./packages/optimizer/

# Install dependencies
RUN npm ci

# Build optimizer (needed for transpile)
FROM base AS optimizer-builder
WORKDIR /app
COPY packages/optimizer ./packages/optimizer
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages/optimizer/node_modules ./packages/optimizer/node_modules
RUN cd packages/optimizer && npm run build

# Build frontend
FROM base AS frontend-builder
WORKDIR /app
COPY packages/frontend ./packages/frontend
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages/frontend/node_modules ./packages/frontend/node_modules
COPY --from=optimizer-builder /app/packages/optimizer ./packages/optimizer

ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_API_URL=http://localhost:3001

RUN cd packages/frontend && npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=frontend-builder /app/packages/frontend/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Copy built application
COPY --from=frontend-builder --chown=nextjs:nodejs /app/packages/frontend/.next/standalone ./
COPY --from=frontend-builder --chown=nextjs:nodejs /app/packages/frontend/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "packages/frontend/server.js"]
