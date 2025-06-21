import api from '../api';
import { useAuthStore } from '../store';

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username?: string;
}

interface AuthResponse {
  success: boolean;
  data?: {
    user: any;
    tokenType?: string;
  };
  message?: string;
}

class AuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post('/auth/register', data);
    return response.data;
  }

  async verify(): Promise<AuthResponse> {
    const response = await api.get('/auth/verify');
    return response.data;
  }

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  }

  async refresh(): Promise<void> {
    await api.post('/auth/refresh');
  }

  // Check if user is authenticated by verifying with the server
  async isAuthenticated(): Promise<boolean> {
    try {
      const response = await this.verify();
      return response.success === true;
    } catch {
      return false;
    }
  }

  // Get current user from store
  getCurrentUser() {
    return useAuthStore.getState().user;
  }
}

export const authService = new AuthService();