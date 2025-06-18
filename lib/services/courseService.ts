import { BaseService } from './baseService';
import { Course } from '../types';

class CourseService extends BaseService<Course> {
  protected endpoint = '/courses';
}

export const courseService = new CourseService(); 