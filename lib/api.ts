import axios, {
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";
import { useAuthStore } from "./store";

interface ErrorResponse {
  message: string;
  error?: string;
  success?: boolean;
}

// Create axios instance with default config
// Now pointing to our Next.js API routes instead of backend directly
const api = axios.create({
  baseURL: "/api", // Use Next.js API routes
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000, // 30 seconds
  withCredentials: true, // Important for cookies
});

// Add request interceptor
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Ensure cookies are sent with requests
    config.withCredentials = true;
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError<ErrorResponse>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Handle 401 errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Try to refresh token
        await api.post("/auth/refresh");
        
        // Retry original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        // Use setTimeout to avoid state update during render
        if (typeof window !== "undefined") {
          setTimeout(() => {
            const authStore = useAuthStore.getState();
            authStore.logout().then(() => {
              window.location.href = "/login";
            });
          }, 0);
        }
        
        return Promise.reject(refreshError);
      }
    }

    // Handle network errors
    if (!error.response) {
      console.error("Network Error:", error.message);
      return Promise.reject(
        new Error("Network error. Please check your connection.")
      );
    }

    // Handle server errors
    const errorMessage = error.response.data?.message || error.message;
    
    // Enhanced error logging for debugging
    console.error("=== API ERROR DETAILS ===");
    console.error("Status:", error.response?.status);
    console.error("URL:", error.config?.url);
    console.error("Method:", error.config?.method?.toUpperCase());
    console.error("Request Data:", error.config?.data);
    console.error("Response Data:", error.response?.data);
    console.error("Error Message:", errorMessage);
    console.error("Full Error:", error);
    console.error("========================");
    
    return Promise.reject(new Error(errorMessage));
  }
);

export default api;

// Helper functions for common HTTP methods
export const apiClient = {
  get: <T = any>(url: string, config?: any) => 
    api.get<T>(url, config).then(res => res.data),
  
  post: <T = any>(url: string, data?: any, config?: any) => 
    api.post<T>(url, data, config).then(res => res.data),
  
  put: <T = any>(url: string, data?: any, config?: any) => 
    api.put<T>(url, data, config).then(res => res.data),
  
  patch: <T = any>(url: string, data?: any, config?: any) => 
    api.patch<T>(url, data, config).then(res => res.data),
  
  delete: <T = any>(url: string, config?: any) => 
    api.delete<T>(url, config).then(res => res.data),
};