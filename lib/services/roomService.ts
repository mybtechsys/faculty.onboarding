import { BaseService } from './baseService';
import { Room } from '../types';

class RoomService extends BaseService<Room> {
  protected endpoint = '/rooms';
}

export const roomService = new RoomService(); 