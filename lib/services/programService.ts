import api from '../api';
import { BaseService } from './baseService';
import { Program } from '../types';

class ProgramService extends BaseService<Program> {
  protected endpoint = '/programs';

  async toggleStatus(id: string): Promise<Program> {
    const response = await api.patch(`${this.fullEndpoint}/${id}/toggle-status`);
    return response.data;
  }
}

export const programService = new ProgramService(); 