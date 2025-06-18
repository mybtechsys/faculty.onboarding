import api from '../api';
import type { Institute } from '@/app/dashboard/institutes/page';

export const instituteService = {
  // Get all institutes
  getAll: async (): Promise<Institute[]> => {
    const response = await api.get('/institutes');
    return response.data;
  },

  // Get a single institute by ID
  getById: async (id: string): Promise<Institute> => {
    const response = await api.get(`/institutes/${id}`);
    return response.data;
  },

  // Create a new institute
  create: async (institute: Omit<Institute, 'id'>): Promise<Institute> => {
    const response = await api.post('/institutes', institute);
    return response.data;
  },

  // Update an existing institute
  update: async (id: string, institute: Partial<Institute>): Promise<Institute> => {
    const response = await api.put(`/institutes/${id}`, institute);
    return response.data;
  },

  // Delete an institute
  delete: async (id: string): Promise<void> => {
    await api.delete(`/institutes/${id}`);
  },

  // Toggle institute status
  toggleStatus: async (id: string): Promise<Institute> => {
    const response = await api.patch(`/institutes/${id}/toggle-status`);
    return response.data;
  },
}; 