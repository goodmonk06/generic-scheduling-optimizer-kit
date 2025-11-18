'use client';

import { useState, useEffect } from 'react';
import { resourcesApi } from '@/lib/api';
import type { Resource } from '@/types';

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    attributes: '{}',
  });

  useEffect(() => {
    loadResources();
  }, [filter]);

  const loadResources = async () => {
    try {
      setLoading(true);
      const data = await resourcesApi.getAll(filter || undefined);
      setResources(data);
    } catch (error) {
      console.error('Failed to load resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let attributes = {};
      try {
        attributes = JSON.parse(formData.attributes);
      } catch {
        alert('Invalid JSON in attributes field');
        return;
      }

      await resourcesApi.create({
        name: formData.name,
        type: formData.type,
        attributes,
      });

      setFormData({ name: '', type: '', attributes: '{}' });
      setShowForm(false);
      loadResources();
    } catch (error) {
      console.error('Failed to create resource:', error);
      alert('Failed to create resource');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this resource?')) return;

    try {
      await resourcesApi.delete(id);
      loadResources();
    } catch (error) {
      console.error('Failed to delete resource:', error);
      alert('Failed to delete resource');
    }
  };

  const uniqueTypes = Array.from(new Set(resources.map((r) => r.type)));

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Resources</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? 'Cancel' : '+ Add Resource'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h2 className="text-xl font-semibold mb-4">Add New Resource</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <input
                type="text"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="input"
                placeholder="e.g., nurse, doctor, room"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Attributes (JSON)
              </label>
              <textarea
                value={formData.attributes}
                onChange={(e) => setFormData({ ...formData, attributes: e.target.value })}
                className="input"
                rows={4}
                placeholder='{"skill": "ICU", "yearsExperience": 5}'
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Create Resource
            </button>
          </form>
        </div>
      )}

      <div className="card mb-6">
        <div className="flex gap-4 items-center">
          <label className="font-medium">Filter by type:</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input w-auto"
          >
            <option value="">All Types</option>
            {uniqueTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {filter && (
            <button onClick={() => setFilter('')} className="btn btn-secondary">
              Clear Filter
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="text-gray-500">Loading resources...</div>
        </div>
      ) : resources.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 mb-4">No resources found</p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            Add Your First Resource
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {resources.map((resource) => (
            <div key={resource.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold">{resource.name}</h3>
                    <span className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm font-medium">
                      {resource.type}
                    </span>
                  </div>

                  {Object.keys(resource.attributes).length > 0 && (
                    <div className="mt-3">
                      <h4 className="text-sm font-medium text-gray-600 mb-2">
                        Attributes:
                      </h4>
                      <div className="bg-gray-50 p-3 rounded">
                        <pre className="text-sm text-gray-700 overflow-x-auto">
                          {JSON.stringify(resource.attributes, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}

                  <div className="mt-3 text-sm text-gray-500">
                    Created: {new Date(resource.createdAt).toLocaleString()}
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(resource.id)}
                  className="btn btn-danger ml-4"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
