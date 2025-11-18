'use client';

import type { Requirement } from '@/types';

interface RequirementsListProps {
  requirements: Requirement[];
  onDelete: (id: string) => void;
}

export default function RequirementsList({ requirements, onDelete }: RequirementsListProps) {
  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString();
  };

  const formatConstraint = (constraint: any) => {
    if (constraint.type === 'required_skill') {
      return `Skill: ${constraint.field} ${constraint.operator} ${JSON.stringify(constraint.value)}`;
    }
    if (constraint.type === 'preference') {
      return `Preference: ${constraint.field} = ${constraint.value}`;
    }
    if (constraint.type === 'availability') {
      return `Availability required`;
    }
    return constraint.type;
  };

  return (
    <div className="space-y-4">
      {requirements.map((req) => (
        <div key={req.id} className="card hover:shadow-lg transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <h3 className="text-lg font-semibold">
                  {req.count}x {req.resourceType}
                </h3>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    req.priority >= 8
                      ? 'bg-red-100 text-red-800'
                      : req.priority >= 5
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  Priority: {req.priority}
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-3">
                <div>
                  <div className="text-sm font-medium text-gray-600">Time Window</div>
                  <div className="text-sm text-gray-800">
                    {formatDateTime(req.timeWindow.start)}
                    <br />
                    to {formatDateTime(req.timeWindow.end)}
                  </div>
                </div>

                {req.constraints && req.constraints.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-gray-600 mb-1">
                      Constraints ({req.constraints.length})
                    </div>
                    <div className="text-sm text-gray-800 space-y-1">
                      {req.constraints.map((constraint, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-primary-600">•</span>
                          {formatConstraint(constraint)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {req.timeWindow.durationMinutes && (
                <div className="text-sm text-gray-500">
                  Duration: {req.timeWindow.durationMinutes} minutes (
                  {(req.timeWindow.durationMinutes / 60).toFixed(1)} hours)
                </div>
              )}
            </div>

            <button
              onClick={() => onDelete(req.id)}
              className="btn btn-danger ml-4"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
