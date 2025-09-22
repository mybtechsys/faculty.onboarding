import axios, {
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";
import { useAuthStore } from "./store/auth-store";
import tokenManager from "./auth/token-manager";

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

// Add request interceptor with automatic token refresh
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Ensure cookies are sent with requests
    config.withCredentials = true;

    // Skip token check for auth endpoints
    if (config.url?.includes("/auth/")) {
      return config;
    }

    // Check if token needs refresh before making request
    if (typeof window !== "undefined" && tokenManager.isTokenExpired()) {
      try {
        await tokenManager.refreshToken();
      } catch (error) {
        console.error("Failed to refresh token before request:", error);
        // Continue with request anyway, will handle 401 in response interceptor
      }
    }

    // Add access token to header if available
    const tokens = tokenManager.getTokens();
    if (tokens?.accessToken) {
      config.headers.Authorization = `Bearer ${tokens.accessToken}`;
    }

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

    // Handle 401 errors with token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Skip refresh for auth endpoints
      if (originalRequest.url?.includes("/auth/")) {
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        // Try to refresh token using token manager
        const tokenData = await tokenManager.refreshToken();

        // Update authorization header with new token
        if (tokenData.accessToken) {
          originalRequest.headers.Authorization = `Bearer ${tokenData.accessToken}`;
        }

        // Retry original request with new token
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        tokenManager.clearTokens();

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

    // Handle server errors - check for detailed error message first
    const errorMessage =
      error.response?.data?.data?.error ||
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message;

    // Enhanced error logging for debugging
    let parsedPayload = null;
    if (error?.config?.data) {
      if (typeof error.config.data === "string") {
        try {
          parsedPayload = JSON.parse(error.config.data);
        } catch {
          parsedPayload = error.config.data; // Keep as string if parsing fails
        }
      } else {
        parsedPayload = error.config.data;
      }
    }

    const debugObject = {
      url: error?.config?.url || "N/A",
      method: error?.config?.method?.toUpperCase() || "N/A",
      payload: parsedPayload,
      response: {
        status: error?.response?.status || "No response",
        message:
          error?.response?.data?.message || error?.message || "Unknown error",
        data: error?.response?.data || null,
      },
      currentPage:
        typeof window !== "undefined" ? window.location.pathname : "N/A",
      timestamp: new Date().toISOString(),
      commonIssues: [
        "The backend api is not adjusted",
        "Proxy misconfiguration",
        "Not understading the main goal",
        "Maximum call stack size exceeded",
      ],
    };

    console.error("=== API ERROR DETAILS ===");
    console.error(JSON.stringify(debugObject, null, 2));
    console.error("========================");

    // Preserve the original error structure but with a better message
    const enhancedError = error;
    enhancedError.message = errorMessage;

    return Promise.reject(enhancedError);
  }
);

export default api;

// Helper functions for common HTTP methods
export const apiClient = {
  get: <T = any>(url: string, config?: any) =>
    api.get<T>(url, config).then((res) => res.data),

  post: <T = any>(url: string, data?: any, config?: any) =>
    api.post<T>(url, data, config).then((res) => res.data),

  put: <T = any>(url: string, data?: any, config?: any) =>
    api.put<T>(url, data, config).then((res) => res.data),

  patch: <T = any>(url: string, data?: any, config?: any) =>
    api.patch<T>(url, data, config).then((res) => res.data),

  delete: <T = any>(url: string, config?: any) =>
    api.delete<T>(url, config).then((res) => res.data),
};
