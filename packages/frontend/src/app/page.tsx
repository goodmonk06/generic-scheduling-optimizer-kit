import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4 text-gray-900">
          Generic Scheduling Optimizer Kit
        </h1>
        <p className="text-xl text-gray-600">
          A flexible scheduling optimizer with resources, time slots, and constraints
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-12">
        <div className="card hover:shadow-xl transition-shadow">
          <div className="text-4xl mb-4">📋</div>
          <h2 className="text-2xl font-semibold mb-2">Define Scenarios</h2>
          <p className="text-gray-600 mb-4">
            Create scheduling scenarios with specific requirements, constraints, and time windows
          </p>
          <Link href="/scenarios/new" className="btn btn-primary">
            Create Scenario
          </Link>
        </div>

        <div className="card hover:shadow-xl transition-shadow">
          <div className="text-4xl mb-4">👥</div>
          <h2 className="text-2xl font-semibold mb-2">Manage Resources</h2>
          <p className="text-gray-600 mb-4">
            Add and configure resources like people, rooms, or assets with custom attributes
          </p>
          <Link href="/resources" className="btn btn-primary">
            View Resources
          </Link>
        </div>

        <div className="card hover:shadow-xl transition-shadow">
          <div className="text-4xl mb-4">⚡</div>
          <h2 className="text-2xl font-semibold mb-2">Run Optimizer</h2>
          <p className="text-gray-600 mb-4">
            Let the scheduling engine find optimal assignments based on your constraints
          </p>
          <Link href="/scenarios" className="btn btn-primary">
            View Scenarios
          </Link>
        </div>

        <div className="card hover:shadow-xl transition-shadow">
          <div className="text-4xl mb-4">📅</div>
          <h2 className="text-2xl font-semibold mb-2">View Schedule</h2>
          <p className="text-gray-600 mb-4">
            Visualize the optimized schedule in an interactive calendar view
          </p>
          <Link href="/scenarios" className="btn btn-primary">
            Browse Schedules
          </Link>
        </div>
      </div>

      <div className="card bg-primary-50 border-2 border-primary-200">
        <h2 className="text-2xl font-semibold mb-4">Getting Started</h2>
        <ol className="list-decimal list-inside space-y-2 text-gray-700">
          <li>
            <strong>Add Resources</strong> - Define your people, rooms, or assets with their
            attributes and availability
          </li>
          <li>
            <strong>Create a Scenario</strong> - Set up a scheduling scenario with your requirements
          </li>
          <li>
            <strong>Define Requirements</strong> - Specify what resources you need, when, and any
            constraints
          </li>
          <li>
            <strong>Run Optimization</strong> - Let the engine find the best schedule
          </li>
          <li>
            <strong>Review Results</strong> - View and analyze the proposed schedule
          </li>
        </ol>
      </div>
    </div>
  );
}
