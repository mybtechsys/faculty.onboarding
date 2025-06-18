import { BaseService } from './baseService';
import { Curriculum } from '../types';

class CurriculumService extends BaseService<Curriculum> {
  protected endpoint = '/api/curriculum';
}

export const curriculumService = new CurriculumService(); 