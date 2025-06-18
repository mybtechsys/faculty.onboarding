import { BaseService } from './baseService';
import { Subject } from '../types';

class SubjectService extends BaseService<Subject> {
  protected endpoint = '/api/subjects';
}

export const subjectService = new SubjectService(); 