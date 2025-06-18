import api from '../api';
import { Profile } from '../types';

class ProfileService {
  async get(): Promise<Profile> {
    const response = await api.get('/profile');
    return response.data;
  }

  async update(profile: Profile): Promise<Profile> {
    const response = await api.put('/profile', profile);
    return response.data;
  }
}

export const profileService = new ProfileService(); 