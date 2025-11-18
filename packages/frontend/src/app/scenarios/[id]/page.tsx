'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { scenariosApi, resourcesApi } from '@/lib/api';
import type { Scenario, Resource, Solution } from '@/types';
import ScheduleCalendar from '@/components/ScheduleCalendar';
import RequirementForm from '@/components/RequirementForm';
import RequirementsList from '@/components/RequirementsList';

export default function ScenarioDetailPage() {
  const params = useParams();
  const scenarioId = params.id as string;

  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [solutions, setSolutions] = useState<Solution[]>([]);
  const [selectedSolution, setSelectedSolution] = useState<Solution | null>(null);
  const [loading, setLoading] = useState(true);
  const [optimizing, setOptimizing] = useState(false);
  const [activeTab, setActiveTab] = useState<'requirements' | 'schedule'>('requirements');
  const [showRequirementForm, setShowRequirementForm] = useState(false);

  useEffect(() => {
    loadData();
  }, [scenarioId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [scenarioData, resourcesData, solutionsData] = await Promise.all([
        scenariosApi.getById(scenarioId),
        resourcesApi.getAll(),
        scenariosApi.getSolutions(scenarioId, 10),
      ]);

      setScenario(scenarioData);
      setResources(resourcesData);
      setSolutions(solutionsData);

      if (solutionsData.length > 0) {
        setSelectedSolution(solutionsData[0]);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOptimize = async () => {
    try {
      setOptimizing(true);
      const solution = await scenariosApi.optimize(scenarioId, {
        config: {
          allowPartialSolutions: true,
          timeout: 30000,
        },
      });

      setSolutions([solution, ...solutions]);
      setSelectedSolution(solution);
      setActiveTab('schedule');
      alert('Optimization completed successfully!');
    } catch (error) {
      console.error('Optimization failed:', error);
      alert('Optimization failed. Please check your requirements and try again.');
    } finally {
      setOptimizing(false);
    }
  };

  const handleDeleteRequirement = async (requirementId: string) => {
    if (!confirm('Are you sure you want to delete this requirement?')) return;

    try {
      await scenariosApi.deleteRequirement(scenarioId, requirementId);
      loadData();
    } catch (error) {
      console.error('Failed to delete requirement:', error);
      alert('Failed to delete requirement');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500">Loading scenario...</div>
      </div>
    );
  }

  if (!scenario) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500">Scenario not found</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">{scenario.name}</h1>
        {scenario.description && (
          <p className="text-gray-600">{scenario.description}</p>
        )}
      </div>

      <div className="flex gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('requirements')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'requirements'
              ? 'text-primary-600 border-b-2 border-primary-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Requirements ({scenario.requirements?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('schedule')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'schedule'
              ? 'text-primary-600 border-b-2 border-primary-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Schedule ({solutions.length} solutions)
        </button>
      </div>

      {activeTab === 'requirements' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Requirements</h2>
            <div className="flex gap-3">
              <button
                onClick={() => setShowRequirementForm(!showRequirementForm)}
                className="btn btn-secondary"
              >
                {showRequirementForm ? 'Cancel' : '+ Add Requirement'}
              </button>
              <button
                onClick={handleOptimize}
                disabled={optimizing || !scenario.requirements || scenario.requirements.length === 0}
                className="btn btn-primary"
              >
                {optimizing ? 'Optimizing...' : '⚡ Run Optimizer'}
              </button>
            </div>
          </div>

          {showRequirementForm && (
            <div className="card">
              <RequirementForm
                scenarioId={scenarioId}
                onSuccess={() => {
                  setShowRequirementForm(false);
                  loadData();
                }}
              />
            </div>
          )}

          {scenario.requirements && scenario.requirements.length > 0 ? (
            <RequirementsList
              requirements={scenario.requirements}
              onDelete={handleDeleteRequirement}
            />
          ) : (
            <div className="card text-center py-12">
              <p className="text-gray-500 mb-4">
                No requirements defined yet. Add requirements to specify your scheduling needs.
              </p>
              <button
                onClick={() => setShowRequirementForm(true)}
                className="btn btn-primary"
              >
                Add First Requirement
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'schedule' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Schedule View</h2>
            {solutions.length > 1 && (
              <div className="flex items-center gap-3">
                <label className="text-sm font-medium">Solution:</label>
                <select
                  value={selectedSolution?.id || ''}
                  onChange={(e) => {
                    const solution = solutions.find((s) => s.id === e.target.value);
                    setSelectedSolution(solution || null);
                  }}
                  className="input w-auto"
                >
                  {solutions.map((solution, index) => (
                    <option key={solution.id} value={solution.id}>
                      Solution {index + 1} (Score: {solution.score.toFixed(0)}) -{' '}
                      {new Date(solution.createdAt).toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {selectedSolution ? (
            <div>
              <div className="card mb-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-primary-600">
                      {selectedSolution.solution.assignments.length}
                    </div>
                    <div className="text-sm text-gray-600">Total Assignments</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {selectedSolution.score.toFixed(0)}
                    </div>
                    <div className="text-sm text-gray-600">Score</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-600">
                      {selectedSolution.solution.unmetRequirements.length}
                    </div>
                    <div className="text-sm text-gray-600">Unmet Requirements</div>
                  </div>
                </div>
              </div>

              <ScheduleCalendar
                solution={selectedSolution}
                resources={resources}
                requirements={scenario.requirements || []}
              />
            </div>
          ) : (
            <div className="card text-center py-12">
              <p className="text-gray-500 mb-4">
                No schedule generated yet. Run the optimizer to create a schedule.
              </p>
              <button
                onClick={handleOptimize}
                disabled={optimizing || !scenario.requirements || scenario.requirements.length === 0}
                className="btn btn-primary"
              >
                {optimizing ? 'Optimizing...' : '⚡ Run Optimizer'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
