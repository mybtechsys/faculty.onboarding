import { BaseService } from './baseService';
import { Program } from '../types';

class ProgramService extends BaseService<Program> {
  protected endpoint = '/programs';
}

export const programService = new ProgramService(); 