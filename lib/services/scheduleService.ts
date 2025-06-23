import { BaseService } from './baseService';
import { Schedule } from '../types';

class ScheduleService extends BaseService<Schedule> {
  protected endpoint = '/api/schedules';
}

export const scheduleService = new ScheduleService(); 