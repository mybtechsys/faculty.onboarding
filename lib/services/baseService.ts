import api from '../api';

export abstract class BaseService<T> {
  protected abstract endpoint: string;

  protected get fullEndpoint(): string {
    return `/api${this.endpoint}`;
  }

  async getAll(): Promise<T[]> {
    const response = await api.get(this.fullEndpoint);
    return response.data;
  }

  async getById(id: string): Promise<T> {
    const response = await api.get(`${this.fullEndpoint}/${id}`);
    return response.data;
  }

  async create(data: Omit<T, 'id'>): Promise<T> {
    const response = await api.post(this.fullEndpoint, data);
    return response.data;
  }

  async update(id: string, data: T): Promise<T> {
    const response = await api.put(`${this.fullEndpoint}/${id}`, data);
    return response.data;
  }

  async delete(id: string): Promise<void> {
    await api.delete(`${this.fullEndpoint}/${id}`);
  }
} 