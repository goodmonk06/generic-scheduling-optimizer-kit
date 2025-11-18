'use client';

import { useState } from 'react';
import { scenariosApi } from '@/lib/api';

interface RequirementFormProps {
  scenarioId: string;
  onSuccess: () => void;
}

export default function RequirementForm({ scenarioId, onSuccess }: RequirementFormProps) {
  const [formData, setFormData] = useState({
    resourceType: '',
    count: 1,
    priority: 1,
    timeWindow: {
      start: '',
      end: '',
    },
    constraints: '[]',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);

      let constraints = [];
      try {
        constraints = JSON.parse(formData.constraints);
      } catch {
        alert('Invalid JSON in constraints field');
        setSubmitting(false);
        return;
      }

      await scenariosApi.addRequirement(scenarioId, {
        resourceType: formData.resourceType,
        count: formData.count,
        priority: formData.priority,
        timeWindow: {
          start: formData.timeWindow.start,
          end: formData.timeWindow.end,
        },
        constraints,
      });

      onSuccess();
    } catch (error) {
      console.error('Failed to create requirement:', error);
      alert('Failed to create requirement');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-semibold mb-4">Add Requirement</h3>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">
            Resource Type *
          </label>
          <input
            type="text"
            value={formData.resourceType}
            onChange={(e) =>
              setFormData({ ...formData, resourceType: e.target.value })
            }
            className="input"
            placeholder="e.g., nurse, doctor, room"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Count *
          </label>
          <input
            type="number"
            value={formData.count}
            onChange={(e) =>
              setFormData({ ...formData, count: parseInt(e.target.value) })
            }
            className="input"
            min="1"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Priority (1-10) *
        </label>
        <input
          type="number"
          value={formData.priority}
          onChange={(e) =>
            setFormData({ ...formData, priority: parseInt(e.target.value) })
          }
          className="input"
          min="1"
          max="10"
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          Higher priority = more important
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">
            Start Time *
          </label>
          <input
            type="datetime-local"
            value={formData.timeWindow.start}
            onChange={(e) =>
              setFormData({
                ...formData,
                timeWindow: { ...formData.timeWindow, start: e.target.value },
              })
            }
            className="input"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            End Time *
          </label>
          <input
            type="datetime-local"
            value={formData.timeWindow.end}
            onChange={(e) =>
              setFormData({
                ...formData,
                timeWindow: { ...formData.timeWindow, end: e.target.value },
              })
            }
            className="input"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Constraints (JSON Array)
        </label>
        <textarea
          value={formData.constraints}
          onChange={(e) =>
            setFormData({ ...formData, constraints: e.target.value })
          }
          className="input"
          rows={6}
          placeholder={`[
  {
    "type": "required_skill",
    "field": "certifications",
    "operator": "contains",
    "value": "RN"
  }
]`}
        />
        <p className="text-xs text-gray-500 mt-1">
          Define constraints that resources must satisfy. Leave as [] for no constraints.
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="btn btn-primary"
      >
        {submitting ? 'Adding...' : 'Add Requirement'}
      </button>
    </form>
  );
}
