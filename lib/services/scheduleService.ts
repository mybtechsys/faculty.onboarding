import { BaseService } from './baseService';
import { Schedule } from '../types';

class ScheduleService extends BaseService<Schedule> {
  protected endpoint = '/api/schedule';
}

export const scheduleService = new ScheduleService(); 