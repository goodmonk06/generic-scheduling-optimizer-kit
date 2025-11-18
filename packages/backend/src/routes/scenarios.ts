import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../prisma';
import { createOptimizer } from '@gsok/optimizer';
import type { Resource, Requirement } from '@gsok/optimizer';

const createScenarioSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});

const createRequirementSchema = z.object({
  resourceType: z.string().min(1),
  count: z.number().int().positive(),
  timeWindow: z.object({
    start: z.string().datetime(),
    end: z.string().datetime(),
    durationMinutes: z.number().int().positive().optional(),
  }),
  constraints: z.array(z.any()).optional().default([]),
  priority: z.number().int().optional().default(1),
});

const optimizeScenarioSchema = z.object({
  resourceIds: z.array(z.string()).optional(),
  config: z.object({
    maxIterations: z.number().int().positive().optional(),
    timeout: z.number().int().positive().optional(),
    allowPartialSolutions: z.boolean().optional(),
    preferenceWeight: z.number().optional(),
  }).optional(),
});

export async function scenarioRoutes(fastify: FastifyInstance) {
  // Get all scenarios
  fastify.get('/', async (request, reply) => {
    const scenarios = await prisma.schedulingScenario.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            requirements: true,
            solutions: true,
          },
        },
      },
    });

    return scenarios;
  });

  // Get scenario by ID
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    const scenario = await prisma.schedulingScenario.findUnique({
      where: { id },
      include: {
        requirements: true,
        solutions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!scenario) {
      reply.code(404);
      return { error: 'Scenario not found' };
    }

    // Transform requirements to include parsed JSON
    return {
      ...scenario,
      requirements: scenario.requirements.map(r => ({
        ...r,
        timeWindow: r.timeWindowJson,
        constraints: r.constraintJson,
        timeWindowJson: undefined,
        constraintJson: undefined,
      })),
      solutions: scenario.solutions.map(s => ({
        ...s,
        solution: s.solutionJson,
        solutionJson: undefined,
      })),
    };
  });

  // Create scenario
  fastify.post('/', async (request, reply) => {
    const body = createScenarioSchema.parse(request.body);

    const scenario = await prisma.schedulingScenario.create({
      data: {
        name: body.name,
        description: body.description,
      },
    });

    reply.code(201);
    return scenario;
  });

  // Update scenario
  fastify.put('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = createScenarioSchema.partial().parse(request.body);

    try {
      const scenario = await prisma.schedulingScenario.update({
        where: { id },
        data: body,
      });

      return scenario;
    } catch (error) {
      reply.code(404);
      return { error: 'Scenario not found' };
    }
  });

  // Delete scenario
  fastify.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      await prisma.schedulingScenario.delete({
        where: { id },
      });

      reply.code(204);
      return;
    } catch (error) {
      reply.code(404);
      return { error: 'Scenario not found' };
    }
  });

  // Add requirement to scenario
  fastify.post('/:id/requirements', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = createRequirementSchema.parse(request.body);

    // Verify scenario exists
    const scenario = await prisma.schedulingScenario.findUnique({
      where: { id },
    });

    if (!scenario) {
      reply.code(404);
      return { error: 'Scenario not found' };
    }

    const requirement = await prisma.scenarioRequirement.create({
      data: {
        scenarioId: id,
        resourceType: body.resourceType,
        count: body.count,
        timeWindowJson: body.timeWindow,
        constraintJson: body.constraints,
        priority: body.priority,
      },
    });

    reply.code(201);
    return {
      ...requirement,
      timeWindow: requirement.timeWindowJson,
      constraints: requirement.constraintJson,
      timeWindowJson: undefined,
      constraintJson: undefined,
    };
  });

  // Update requirement
  fastify.put('/:id/requirements/:requirementId', async (request, reply) => {
    const { requirementId } = request.params as { id: string; requirementId: string };
    const body = createRequirementSchema.partial().parse(request.body);

    try {
      const requirement = await prisma.scenarioRequirement.update({
        where: { id: requirementId },
        data: {
          ...(body.resourceType && { resourceType: body.resourceType }),
          ...(body.count && { count: body.count }),
          ...(body.timeWindow && { timeWindowJson: body.timeWindow }),
          ...(body.constraints && { constraintJson: body.constraints }),
          ...(body.priority !== undefined && { priority: body.priority }),
        },
      });

      return {
        ...requirement,
        timeWindow: requirement.timeWindowJson,
        constraints: requirement.constraintJson,
        timeWindowJson: undefined,
        constraintJson: undefined,
      };
    } catch (error) {
      reply.code(404);
      return { error: 'Requirement not found' };
    }
  });

  // Delete requirement
  fastify.delete('/:id/requirements/:requirementId', async (request, reply) => {
    const { requirementId } = request.params as { id: string; requirementId: string };

    try {
      await prisma.scenarioRequirement.delete({
        where: { id: requirementId },
      });

      reply.code(204);
      return;
    } catch (error) {
      reply.code(404);
      return { error: 'Requirement not found' };
    }
  });

  // Optimize scenario - run the scheduler
  fastify.post('/:id/optimize', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = optimizeScenarioSchema.parse(request.body);

    // Get scenario with requirements
    const scenario = await prisma.schedulingScenario.findUnique({
      where: { id },
      include: {
        requirements: true,
      },
    });

    if (!scenario) {
      reply.code(404);
      return { error: 'Scenario not found' };
    }

    // Get resources
    let resources = await prisma.resource.findMany();

    // Filter by provided resource IDs if specified
    if (body.resourceIds && body.resourceIds.length > 0) {
      resources = resources.filter(r => body.resourceIds!.includes(r.id));
    }

    // Transform to optimizer format
    const optimizerResources: Resource[] = resources.map(r => ({
      id: r.id,
      name: r.name,
      type: r.type,
      attributes: r.attributesJson as Record<string, any>,
    }));

    const optimizerRequirements: Requirement[] = scenario.requirements.map(r => ({
      id: r.id,
      resourceType: r.resourceType,
      count: r.count,
      timeWindow: r.timeWindowJson as any,
      constraints: r.constraintJson as any,
      priority: r.priority,
    }));

    // Run optimization
    const optimizer = createOptimizer();
    const schedule = await optimizer.optimize({
      resources: optimizerResources,
      requirements: optimizerRequirements,
      config: body.config,
    });

    // Save solution
    const solution = await prisma.scenarioSolution.create({
      data: {
        scenarioId: id,
        solutionJson: schedule,
        score: schedule.score,
      },
    });

    return {
      ...solution,
      solution: solution.solutionJson,
      solutionJson: undefined,
    };
  });

  // Get scenario solutions
  fastify.get('/:id/solutions', async (request, reply) => {
    const { id } = request.params as { id: string };
    const { limit = '10' } = request.query as { limit?: string };

    const solutions = await prisma.scenarioSolution.findMany({
      where: { scenarioId: id },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit),
    });

    return solutions.map(s => ({
      ...s,
      solution: s.solutionJson,
      solutionJson: undefined,
    }));
  });

  // Get specific solution
  fastify.get('/:id/solutions/:solutionId', async (request, reply) => {
    const { solutionId } = request.params as { id: string; solutionId: string };

    const solution = await prisma.scenarioSolution.findUnique({
      where: { id: solutionId },
    });

    if (!solution) {
      reply.code(404);
      return { error: 'Solution not found' };
    }

    return {
      ...solution,
      solution: solution.solutionJson,
      solutionJson: undefined,
    };
  });
}
