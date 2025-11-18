-- CreateTable
CREATE TABLE "Resource" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "attributesJson" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Resource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TimeSlot" (
    "id" TEXT NOT NULL,
    "start" TIMESTAMP(3) NOT NULL,
    "end" TIMESTAMP(3) NOT NULL,
    "metaJson" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TimeSlot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SchedulingScenario" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SchedulingScenario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScenarioRequirement" (
    "id" TEXT NOT NULL,
    "scenarioId" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "timeWindowJson" JSONB NOT NULL,
    "constraintJson" JSONB NOT NULL DEFAULT '[]',
    "priority" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScenarioRequirement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScenarioSolution" (
    "id" TEXT NOT NULL,
    "scenarioId" TEXT NOT NULL,
    "solutionJson" JSONB NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ScenarioSolution_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Resource_type_idx" ON "Resource"("type");

-- CreateIndex
CREATE INDEX "TimeSlot_start_end_idx" ON "TimeSlot"("start", "end");

-- CreateIndex
CREATE INDEX "ScenarioRequirement_scenarioId_idx" ON "ScenarioRequirement"("scenarioId");

-- CreateIndex
CREATE INDEX "ScenarioRequirement_resourceType_idx" ON "ScenarioRequirement"("resourceType");

-- CreateIndex
CREATE INDEX "ScenarioSolution_scenarioId_idx" ON "ScenarioSolution"("scenarioId");

-- CreateIndex
CREATE INDEX "ScenarioSolution_createdAt_idx" ON "ScenarioSolution"("createdAt");

-- AddForeignKey
ALTER TABLE "ScenarioRequirement" ADD CONSTRAINT "ScenarioRequirement_scenarioId_fkey" FOREIGN KEY ("scenarioId") REFERENCES "SchedulingScenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScenarioSolution" ADD CONSTRAINT "ScenarioSolution_scenarioId_fkey" FOREIGN KEY ("scenarioId") REFERENCES "SchedulingScenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
