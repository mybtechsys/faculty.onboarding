import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import axios, { AxiosInstance } from "axios";

// Backend URL
const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5050";

/**
 * Creates an axios instance with authorization headers from the incoming request
 * This is used in API routes to forward the JWT token to the backend
 */
export async function createBackendClient(request: NextRequest): Promise<AxiosInstance> {
  // Get cookies from the request
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access-token")?.value;
  
  // Get the authorization header from the incoming request (if any)
  const authHeader = request.headers.get("authorization");

  // Create axios instance with auth headers
  const client = axios.create({
    baseURL: BACKEND_URL,
    headers: {
      "Content-Type": "application/json",
      // Prefer access token from cookie, fallback to auth header
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      ...(authHeader && !accessToken && { Authorization: authHeader }),
    },
    timeout: 30000,
  });

  // Add response interceptor for error handling
  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response) {
        // Create a proper error object that axios can understand
        const axiosError = new Error(error.response.data?.message || error.message);
        (axiosError as any).response = {
          status: error.response.status,
          data: error.response.data,
        };
        throw axiosError;
      }
      throw error;
    }
  );

  return client;
}

/**
 * Utility functions for common HTTP methods with authorization
 */
export const backendApi = {
  get: async <T = any>(request: NextRequest, url: string) => {
    const client = await createBackendClient(request);
    return client.get<T>(url);
  },

  post: async <T = any>(request: NextRequest, url: string, data?: any) => {
    const client = await createBackendClient(request);
    return client.post<T>(url, data);
  },

  put: async <T = any>(request: NextRequest, url: string, data?: any) => {
    const client = await createBackendClient(request);
    return client.put<T>(url, data);
  },

  patch: async <T = any>(request: NextRequest, url: string, data?: any) => {
    const client = await createBackendClient(request);
    return client.patch<T>(url, data);
  },

  delete: async <T = any>(request: NextRequest, url: string) => {
    const client = await createBackendClient(request);
    return client.delete<T>(url);
  },
};