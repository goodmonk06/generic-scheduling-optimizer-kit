import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../prisma';

const createResourceSchema = z.object({
  name: z.string().min(1),
  type: z.string().min(1),
  attributes: z.record(z.any()).optional().default({}),
});

const updateResourceSchema = z.object({
  name: z.string().min(1).optional(),
  type: z.string().min(1).optional(),
  attributes: z.record(z.any()).optional(),
});

export async function resourceRoutes(fastify: FastifyInstance) {
  // Get all resources
  fastify.get('/', async (request, reply) => {
    const { type } = request.query as { type?: string };

    const resources = await prisma.resource.findMany({
      where: type ? { type } : undefined,
      orderBy: { createdAt: 'desc' },
    });

    return resources.map(r => ({
      ...r,
      attributes: r.attributesJson,
      attributesJson: undefined,
    }));
  });

  // Get resource by ID
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    const resource = await prisma.resource.findUnique({
      where: { id },
    });

    if (!resource) {
      reply.code(404);
      return { error: 'Resource not found' };
    }

    return {
      ...resource,
      attributes: resource.attributesJson,
      attributesJson: undefined,
    };
  });

  // Create resource
  fastify.post('/', async (request, reply) => {
    const body = createResourceSchema.parse(request.body);

    const resource = await prisma.resource.create({
      data: {
        name: body.name,
        type: body.type,
        attributesJson: body.attributes,
      },
    });

    reply.code(201);
    return {
      ...resource,
      attributes: resource.attributesJson,
      attributesJson: undefined,
    };
  });

  // Update resource
  fastify.put('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = updateResourceSchema.parse(request.body);

    try {
      const resource = await prisma.resource.update({
        where: { id },
        data: {
          ...(body.name && { name: body.name }),
          ...(body.type && { type: body.type }),
          ...(body.attributes && { attributesJson: body.attributes }),
        },
      });

      return {
        ...resource,
        attributes: resource.attributesJson,
        attributesJson: undefined,
      };
    } catch (error) {
      reply.code(404);
      return { error: 'Resource not found' };
    }
  });

  // Delete resource
  fastify.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      await prisma.resource.delete({
        where: { id },
      });

      reply.code(204);
      return;
    } catch (error) {
      reply.code(404);
      return { error: 'Resource not found' };
    }
  });

  // Bulk create resources
  fastify.post('/bulk', async (request, reply) => {
    const body = z.array(createResourceSchema).parse(request.body);

    const resources = await prisma.resource.createMany({
      data: body.map(r => ({
        name: r.name,
        type: r.type,
        attributesJson: r.attributes,
      })),
    });

    reply.code(201);
    return { count: resources.count };
  });
}
