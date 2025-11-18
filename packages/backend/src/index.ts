import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from 'dotenv';
import { resourceRoutes } from './routes/resources';
import { timeSlotRoutes } from './routes/timeslots';
import { scenarioRoutes } from './routes/scenarios';
import { AppError, formatErrorResponse } from './lib/errors';
import { logger } from './lib/logger';
import { metrics, METRICS } from './lib/metrics';

// Load environment variables
config();

const PORT = parseInt(process.env.PORT || '3001');
const HOST = process.env.HOST || '0.0.0.0';
const NODE_ENV = process.env.NODE_ENV || 'development';

const fastify = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info',
    transport:
      NODE_ENV === 'development'
        ? {
            target: 'pino-pretty',
            options: {
              translateTime: 'HH:MM:ss Z',
              ignore: 'pid,hostname',
            },
          }
        : undefined,
  },
  disableRequestLogging: NODE_ENV === 'production', // Use custom logging in production
});

// Request logging and metrics middleware
fastify.addHook('onRequest', async (request, reply) => {
  request.startTime = Date.now();

  logger.info('Incoming request', {
    method: request.method,
    url: request.url,
    ip: request.ip,
  });
});

fastify.addHook('onResponse', async (request, reply) => {
  const duration = Date.now() - (request.startTime || Date.now());

  metrics.incrementCounter(METRICS.HTTP_REQUESTS_TOTAL, {
    method: request.method,
    route: request.routerPath || request.url,
    status: reply.statusCode,
  });

  metrics.recordHistogram(METRICS.HTTP_REQUEST_DURATION, duration, {
    method: request.method,
    route: request.routerPath || request.url,
  });

  if (reply.statusCode >= 400) {
    metrics.incrementCounter(METRICS.HTTP_ERRORS_TOTAL, {
      method: request.method,
      route: request.routerPath || request.url,
      status: reply.statusCode,
    });
  }

  logger.info('Request completed', {
    method: request.method,
    url: request.url,
    status: reply.statusCode,
    duration: `${duration}ms`,
  });
});

// Register CORS
fastify.register(cors, {
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
});

// Health check with metrics
fastify.get('/health', async (request, reply) => {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version || '1.0.0',
  };
});

// Metrics endpoint (can be disabled in production for security)
if (NODE_ENV === 'development' || process.env.ENABLE_METRICS_ENDPOINT === 'true') {
  fastify.get('/metrics', async (request, reply) => {
    const allMetrics = metrics.getAllMetrics();

    return {
      counters: Object.fromEntries(allMetrics.counters),
      gauges: Object.fromEntries(allMetrics.gauges),
      histograms: Object.fromEntries(allMetrics.histograms),
    };
  });
}

// Register routes
fastify.register(resourceRoutes, { prefix: '/api/resources' });
fastify.register(timeSlotRoutes, { prefix: '/api/timeslots' });
fastify.register(scenarioRoutes, { prefix: '/api/scenarios' });

// Enhanced error handler
fastify.setErrorHandler((error, request, reply) => {
  // Log the error
  logger.error('Request error', error, {
    method: request.method,
    url: request.url,
    statusCode: error.statusCode || 500,
  });

  // Track error metric
  metrics.incrementCounter(METRICS.HTTP_ERRORS_TOTAL, {
    method: request.method,
    route: request.routerPath || request.url,
    status: error.statusCode || 500,
    errorType: error.name || 'UnknownError',
  });

  // Handle validation errors
  if (error.validation) {
    reply.status(400).send({
      error: {
        code: 'VALIDATION_ERROR',
        message: error.message,
        details: error.validation,
      },
    });
    return;
  }

  // Handle our custom AppError
  if (error instanceof AppError) {
    reply.status(error.statusCode).send(
      formatErrorResponse(error, NODE_ENV === 'development')
    );
    return;
  }

  // Handle all other errors
  const statusCode = error.statusCode || 500;
  reply.status(statusCode).send(
    formatErrorResponse(error, NODE_ENV === 'development')
  );
});

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  logger.info(`Received ${signal}, starting graceful shutdown...`);

  try {
    await fastify.close();
    logger.info('Server closed successfully');
    process.exit(0);
  } catch (err) {
    logger.error('Error during shutdown', err);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start server
const start = async () => {
  try {
    await fastify.listen({ port: PORT, host: HOST });

    logger.info('Server started successfully', {
      port: PORT,
      host: HOST,
      nodeEnv: NODE_ENV,
    });

    console.log(`🚀 Server running at http://${HOST}:${PORT}`);
    console.log(`📊 Health check: http://${HOST}:${PORT}/health`);
    if (NODE_ENV === 'development' || process.env.ENABLE_METRICS_ENDPOINT === 'true') {
      console.log(`📈 Metrics: http://${HOST}:${PORT}/metrics`);
    }
    console.log(`📚 API endpoints:`);
    console.log(`   - POST   /api/resources`);
    console.log(`   - GET    /api/resources`);
    console.log(`   - POST   /api/timeslots`);
    console.log(`   - GET    /api/timeslots`);
    console.log(`   - POST   /api/scenarios`);
    console.log(`   - GET    /api/scenarios`);
    console.log(`   - POST   /api/scenarios/:id/optimize`);
  } catch (err) {
    logger.error('Failed to start server', err);
    process.exit(1);
  }
};

// Add type augmentation for Fastify request
declare module 'fastify' {
  interface FastifyRequest {
    startTime?: number;
  }
}

start();
