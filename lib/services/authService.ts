import api from '../api';
import { LoginCredentials, RegisterData, AuthResponse } from '../types';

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

  // Helper method to store token
  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  // Helper method to get token
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Helper method to remove token
  removeToken(): void {
    localStorage.removeItem('token');
  }

  // Helper method to check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export const authService = new AuthService(); 