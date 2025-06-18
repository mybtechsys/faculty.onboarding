import axios, { AxiosResponse } from "axios";

// Base URL for the Spring Boot API
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5050/api";

// Create axios instance with default config
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
axiosInstance.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token =
      typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      if (typeof window !== "undefined") {
        localStorage.removeItem("authToken");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// Utility functions for different HTTP methods
export async function axiosGet<T = unknown>(
  url: string
): Promise<AxiosResponse<T>> {
  return axiosInstance.get<T>(url);
}

export async function axiosPost<T = unknown>(
  url: string,
  data?: unknown
): Promise<AxiosResponse<T>> {
  return axiosInstance.post<T>(url, data);
}

export async function axiosPut<T = unknown>(
  url: string,
  data?: unknown
): Promise<AxiosResponse<T>> {
  return axiosInstance.put<T>(url, data);
}

export async function axiosPatch<T = unknown>(
  url: string,
  data?: unknown
): Promise<AxiosResponse<T>> {
  return axiosInstance.patch<T>(url, data);
}

export async function axiosDelete<T = unknown>(
  url: string
): Promise<AxiosResponse<T>> {
  return axiosInstance.delete<T>(url);
}

export default axiosInstance;
