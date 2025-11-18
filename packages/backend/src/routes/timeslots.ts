import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../prisma';

const createTimeSlotSchema = z.object({
  start: z.string().datetime(),
  end: z.string().datetime(),
  meta: z.record(z.any()).optional().default({}),
});

export async function timeSlotRoutes(fastify: FastifyInstance) {
  // Get all time slots
  fastify.get('/', async (request, reply) => {
    const { start, end } = request.query as { start?: string; end?: string };

    const timeSlots = await prisma.timeSlot.findMany({
      where: {
        ...(start && { start: { gte: new Date(start) } }),
        ...(end && { end: { lte: new Date(end) } }),
      },
      orderBy: { start: 'asc' },
    });

    return timeSlots.map(t => ({
      ...t,
      meta: t.metaJson,
      metaJson: undefined,
    }));
  });

  // Get time slot by ID
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    const timeSlot = await prisma.timeSlot.findUnique({
      where: { id },
    });

    if (!timeSlot) {
      reply.code(404);
      return { error: 'Time slot not found' };
    }

    return {
      ...timeSlot,
      meta: timeSlot.metaJson,
      metaJson: undefined,
    };
  });

  // Create time slot
  fastify.post('/', async (request, reply) => {
    const body = createTimeSlotSchema.parse(request.body);

    const timeSlot = await prisma.timeSlot.create({
      data: {
        start: new Date(body.start),
        end: new Date(body.end),
        metaJson: body.meta,
      },
    });

    reply.code(201);
    return {
      ...timeSlot,
      meta: timeSlot.metaJson,
      metaJson: undefined,
    };
  });

  // Delete time slot
  fastify.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      await prisma.timeSlot.delete({
        where: { id },
      });

      reply.code(204);
      return;
    } catch (error) {
      reply.code(404);
      return { error: 'Time slot not found' };
    }
  });
}
