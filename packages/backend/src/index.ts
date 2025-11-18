import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from 'dotenv';
import { resourceRoutes } from './routes/resources';
import { timeSlotRoutes } from './routes/timeslots';
import { scenarioRoutes } from './routes/scenarios';

// Load environment variables
config();

const PORT = parseInt(process.env.PORT || '3001');
const HOST = process.env.HOST || '0.0.0.0';

const fastify = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info',
    transport:
      process.env.NODE_ENV === 'development'
        ? {
            target: 'pino-pretty',
            options: {
              translateTime: 'HH:MM:ss Z',
              ignore: 'pid,hostname',
            },
          }
        : undefined,
  },
});

// Register CORS
fastify.register(cors, {
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
});

// Health check
fastify.get('/health', async (request, reply) => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// Register routes
fastify.register(resourceRoutes, { prefix: '/api/resources' });
fastify.register(timeSlotRoutes, { prefix: '/api/timeslots' });
fastify.register(scenarioRoutes, { prefix: '/api/scenarios' });

// Error handler
fastify.setErrorHandler((error, request, reply) => {
  fastify.log.error(error);

  if (error.validation) {
    reply.status(400).send({
      error: 'Validation Error',
      message: error.message,
      details: error.validation,
    });
    return;
  }

  reply.status(error.statusCode || 500).send({
    error: error.name || 'Internal Server Error',
    message: error.message || 'An unexpected error occurred',
  });
});

// Start server
const start = async () => {
  try {
    await fastify.listen({ port: PORT, host: HOST });
    console.log(`🚀 Server running at http://${HOST}:${PORT}`);
    console.log(`📊 Health check: http://${HOST}:${PORT}/health`);
    console.log(`📚 API endpoints:`);
    console.log(`   - POST   /api/resources`);
    console.log(`   - GET    /api/resources`);
    console.log(`   - POST   /api/timeslots`);
    console.log(`   - GET    /api/timeslots`);
    console.log(`   - POST   /api/scenarios`);
    console.log(`   - GET    /api/scenarios`);
    console.log(`   - POST   /api/scenarios/:id/optimize`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
