import api from '../api';
import { BaseService } from './baseService';
import { Faculty } from '../types';

class FacultyService extends BaseService<Faculty> {
  protected endpoint = '/faculty';

  async getAll(): Promise<Faculty[]> {
    const response = await api.get(this.endpoint);
    return response.data;
  }

  async getById(id: string): Promise<Faculty> {
    const response = await api.get(`${this.endpoint}/${id}`);
    return response.data;
  }

  async create(faculty: Omit<Faculty, 'id'>): Promise<Faculty> {
    const response = await api.post(this.endpoint, faculty);
    return response.data;
  }

  async update(id: string, faculty: Faculty): Promise<Faculty> {
    const response = await api.put(`${this.endpoint}/${id}`, faculty);
    return response.data;
  }

  async delete(id: string): Promise<void> {
    await api.delete(`${this.endpoint}/${id}`);
  }

  async toggleStatus(id: string): Promise<Faculty> {
    const response = await api.patch(`${this.endpoint}/${id}/toggle-status`);
    return response.data;
  }
}

export const facultyService = new FacultyService(); 