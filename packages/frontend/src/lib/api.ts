import axios from 'axios';
import type {
  Resource,
  TimeSlot,
  Scenario,
  Requirement,
  Solution,
  OptimizationConfig,
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Resources
export const resourcesApi = {
  getAll: (type?: string) =>
    api.get<Resource[]>('/resources', { params: { type } }).then((r) => r.data),

  getById: (id: string) => api.get<Resource>(`/resources/${id}`).then((r) => r.data),

  create: (data: Omit<Resource, 'id' | 'createdAt' | 'updatedAt'>) =>
    api.post<Resource>('/resources', data).then((r) => r.data),

  update: (id: string, data: Partial<Omit<Resource, 'id' | 'createdAt' | 'updatedAt'>>) =>
    api.put<Resource>(`/resources/${id}`, data).then((r) => r.data),

  delete: (id: string) => api.delete(`/resources/${id}`),

  bulkCreate: (data: Array<Omit<Resource, 'id' | 'createdAt' | 'updatedAt'>>) =>
    api.post('/resources/bulk', data).then((r) => r.data),
};

// Time Slots
export const timeSlotsApi = {
  getAll: (params?: { start?: string; end?: string }) =>
    api.get<TimeSlot[]>('/timeslots', { params }).then((r) => r.data),

  getById: (id: string) => api.get<TimeSlot>(`/timeslots/${id}`).then((r) => r.data),

  create: (data: Omit<TimeSlot, 'id' | 'createdAt' | 'updatedAt'>) =>
    api.post<TimeSlot>('/timeslots', data).then((r) => r.data),

  delete: (id: string) => api.delete(`/timeslots/${id}`),
};

// Scenarios
export const scenariosApi = {
  getAll: () => api.get<Scenario[]>('/scenarios').then((r) => r.data),

  getById: (id: string) => api.get<Scenario>(`/scenarios/${id}`).then((r) => r.data),

  create: (data: Omit<Scenario, 'id' | 'createdAt' | 'updatedAt'>) =>
    api.post<Scenario>('/scenarios', data).then((r) => r.data),

  update: (id: string, data: Partial<Omit<Scenario, 'id' | 'createdAt' | 'updatedAt'>>) =>
    api.put<Scenario>(`/scenarios/${id}`, data).then((r) => r.data),

  delete: (id: string) => api.delete(`/scenarios/${id}`),

  // Requirements
  addRequirement: (scenarioId: string, data: Omit<Requirement, 'id' | 'scenarioId' | 'createdAt' | 'updatedAt'>) =>
    api.post<Requirement>(`/scenarios/${scenarioId}/requirements`, data).then((r) => r.data),

  updateRequirement: (scenarioId: string, requirementId: string, data: Partial<Omit<Requirement, 'id' | 'scenarioId' | 'createdAt' | 'updatedAt'>>) =>
    api.put<Requirement>(`/scenarios/${scenarioId}/requirements/${requirementId}`, data).then((r) => r.data),

  deleteRequirement: (scenarioId: string, requirementId: string) =>
    api.delete(`/scenarios/${scenarioId}/requirements/${requirementId}`),

  // Optimization
  optimize: (scenarioId: string, config?: OptimizationConfig) =>
    api.post<Solution>(`/scenarios/${scenarioId}/optimize`, config).then((r) => r.data),

  getSolutions: (scenarioId: string, limit?: number) =>
    api.get<Solution[]>(`/scenarios/${scenarioId}/solutions`, { params: { limit } }).then((r) => r.data),

  getSolution: (scenarioId: string, solutionId: string) =>
    api.get<Solution>(`/scenarios/${scenarioId}/solutions/${solutionId}`).then((r) => r.data),
};

// Health check
export const healthApi = {
  check: () => api.get('/health').then((r) => r.data),
};

export default api;
