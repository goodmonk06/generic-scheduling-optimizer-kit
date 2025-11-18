'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { scenariosApi } from '@/lib/api';
import type { Scenario } from '@/types';

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadScenarios();
  }, []);

  const loadScenarios = async () => {
    try {
      setLoading(true);
      const data = await scenariosApi.getAll();
      setScenarios(data);
    } catch (error) {
      console.error('Failed to load scenarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this scenario?')) return;

    try {
      await scenariosApi.delete(id);
      loadScenarios();
    } catch (error) {
      console.error('Failed to delete scenario:', error);
      alert('Failed to delete scenario');
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Scheduling Scenarios</h1>
        <Link href="/scenarios/new" className="btn btn-primary">
          + Create Scenario
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="text-gray-500">Loading scenarios...</div>
        </div>
      ) : scenarios.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 mb-4">No scenarios found</p>
          <Link href="/scenarios/new" className="btn btn-primary">
            Create Your First Scenario
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {scenarios.map((scenario) => (
            <div key={scenario.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <Link
                    href={`/scenarios/${scenario.id}`}
                    className="text-xl font-semibold text-primary-600 hover:text-primary-700"
                  >
                    {scenario.name}
                  </Link>

                  {scenario.description && (
                    <p className="text-gray-600 mt-2">{scenario.description}</p>
                  )}

                  <div className="flex gap-6 mt-4 text-sm text-gray-500">
                    <div>
                      <span className="font-medium">Requirements:</span>{' '}
                      {scenario._count?.requirements || 0}
                    </div>
                    <div>
                      <span className="font-medium">Solutions:</span>{' '}
                      {scenario._count?.solutions || 0}
                    </div>
                    <div>
                      <span className="font-medium">Created:</span>{' '}
                      {new Date(scenario.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <Link
                    href={`/scenarios/${scenario.id}`}
                    className="btn btn-primary"
                  >
                    View
                  </Link>
                  <button
                    onClick={() => handleDelete(scenario.id)}
                    className="btn btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
