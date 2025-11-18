'use client';

import { useMemo } from 'react';
import { Calendar, momentLocalizer, Event } from 'react-big-calendar';
import moment from 'moment';
import type { Solution, Resource, Requirement } from '@/types';
import 'react-big-calendar/lib/css/react-big-calendar.css';

// Setup the localizer for react-big-calendar
const localizer = momentLocalizer(moment);

interface ScheduleCalendarProps {
  solution: Solution;
  resources: Resource[];
  requirements: Requirement[];
}

export default function ScheduleCalendar({
  solution,
  resources,
  requirements,
}: ScheduleCalendarProps) {
  const events: Event[] = useMemo(() => {
    return solution.solution.assignments.map((assignment) => {
      const resource = resources.find((r) => r.id === assignment.resourceId);
      const requirement = requirements.find(
        (r) => r.id === assignment.requirementId
      );

      return {
        title: resource ? resource.name : 'Unknown Resource',
        start: new Date(assignment.timeSlot.start),
        end: new Date(assignment.timeSlot.end),
        resource: {
          resourceName: resource?.name || 'Unknown',
          resourceType: resource?.type || 'Unknown',
          requirementType: requirement?.resourceType || 'Unknown',
          requirementId: assignment.requirementId,
        },
      };
    });
  }, [solution, resources, requirements]);

  const eventStyleGetter = (event: Event) => {
    const colors = [
      { bg: '#3b82f6', text: '#ffffff' }, // blue
      { bg: '#10b981', text: '#ffffff' }, // green
      { bg: '#f59e0b', text: '#ffffff' }, // amber
      { bg: '#ef4444', text: '#ffffff' }, // red
      { bg: '#8b5cf6', text: '#ffffff' }, // purple
      { bg: '#ec4899', text: '#ffffff' }, // pink
    ];

    // Hash the requirement ID to get a consistent color
    const requirementId = (event.resource as any)?.requirementId || '';
    const hash = requirementId.split('').reduce((acc, char) => {
      return acc + char.charCodeAt(0);
    }, 0);
    const color = colors[hash % colors.length];

    return {
      style: {
        backgroundColor: color.bg,
        color: color.text,
        border: 'none',
        borderRadius: '4px',
        padding: '2px 5px',
      },
    };
  };

  const CustomEvent = ({ event }: { event: Event }) => {
    const resource = event.resource as any;
    return (
      <div className="text-xs">
        <div className="font-semibold">{event.title}</div>
        <div className="opacity-90">{resource?.resourceType}</div>
      </div>
    );
  };

  // Get date range from events
  const dateRange = useMemo(() => {
    if (events.length === 0) {
      return {
        start: new Date(),
        end: new Date(),
      };
    }

    const dates = events.flatMap((e) => [e.start!, e.end!]);
    return {
      start: new Date(Math.min(...dates.map((d) => d.getTime()))),
      end: new Date(Math.max(...dates.map((d) => d.getTime()))),
    };
  }, [events]);

  if (events.length === 0) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500">No assignments in this solution</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Assignment Details</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Resource
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Start Time
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  End Time
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Duration
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {solution.solution.assignments.map((assignment, idx) => {
                const resource = resources.find(
                  (r) => r.id === assignment.resourceId
                );
                const start = new Date(assignment.timeSlot.start);
                const end = new Date(assignment.timeSlot.end);
                const durationHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);

                return (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {resource?.name || 'Unknown'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {resource?.type || 'Unknown'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {start.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {end.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {durationHours.toFixed(1)}h
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Calendar View</h3>
        <div style={{ height: '600px' }}>
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            defaultView="week"
            views={['month', 'week', 'day', 'agenda']}
            defaultDate={dateRange.start}
            eventPropGetter={eventStyleGetter}
            components={{
              event: CustomEvent,
            }}
            tooltipAccessor={(event) => {
              const resource = event.resource as any;
              return `${event.title} - ${resource?.resourceType}`;
            }}
          />
        </div>
      </div>
    </div>
  );
}
