import { BaseService } from './baseService';
import { User } from '../types';

class UserService extends BaseService<User> {
  protected endpoint = '/users';
}

export const userService = new UserService(); 