import api from '@/lib/api';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username?: string;
}

export interface AuthResponse {
  success: boolean;
  data?: {
    user: any;
    tokenType?: string;
  };
  message?: string;
}

export const authApi = {
  login: (data: LoginRequest) => 
    api.post<AuthResponse>('/auth/login', data),

  register: (data: RegisterRequest) => 
    api.post<AuthResponse>('/auth/register', data),

  logout: () => 
    api.post('/auth/logout'),

  verify: () => 
    api.get<AuthResponse>('/auth/verify'),

  refresh: () => 
    api.post('/auth/refresh'),
};