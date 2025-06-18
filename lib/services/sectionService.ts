import { BaseService } from './baseService';
import { Section } from '../types';

class SectionService extends BaseService<Section> {
  protected endpoint = '/api/sections';
}

export const sectionService = new SectionService(); 