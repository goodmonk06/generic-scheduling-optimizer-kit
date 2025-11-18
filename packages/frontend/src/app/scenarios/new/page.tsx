'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { scenariosApi } from '@/lib/api';

export default function NewScenarioPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [creating, setCreating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreating(true);
      const scenario = await scenariosApi.create(formData);
      router.push(`/scenarios/${scenario.id}`);
    } catch (error) {
      console.error('Failed to create scenario:', error);
      alert('Failed to create scenario');
      setCreating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Create New Scenario</h1>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Scenario Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input"
              placeholder="e.g., Hospital ER - Week of Jan 15"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="input"
              rows={4}
              placeholder="Describe the scheduling scenario, context, and goals..."
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Next Steps</h3>
            <p className="text-sm text-blue-800">
              After creating the scenario, you'll be able to:
            </p>
            <ul className="list-disc list-inside text-sm text-blue-800 mt-2 space-y-1">
              <li>Add requirements (resource needs, time windows, constraints)</li>
              <li>Run the optimization engine</li>
              <li>View and analyze the resulting schedule</li>
            </ul>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={creating}
              className="btn btn-primary"
            >
              {creating ? 'Creating...' : 'Create Scenario'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
