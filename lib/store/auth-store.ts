import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import tokenManager from "../auth/token-manager";

// User type based on backend response
export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "ADMIN" | "FACULTY" | "STAFF" | "USER" | "PROGRAM_ADMIN" | "FINANCE" | "DEAN";
  instituteId?: string;
  instituteName?: string;
  facultyId?: string;
}

// Auth Store Interface
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
  clearLoadingAfterLogin: () => void;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username?: string;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,

        setUser: (user) =>
          set({
            user,
            isAuthenticated: !!user,
            error: null,
          }),

        setLoading: (loading) => set({ isLoading: loading }),

        setError: (error) => set({ error }),

        clearError: () => set({ error: null }),

        clearLoadingAfterLogin: () => {
          const state = get();
          if (state.isAuthenticated) {
            set({ isLoading: false });
          }
        },

        login: async (email, password) => {
          set({ isLoading: true, error: null });
          try {
            const response = await fetch("/api/auth/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email, password }),
            });

            const data = await response.json();
            console.log("🚀 ~ login: ~ data:", data);

            if (!response.ok) {
              // Use the more descriptive error message from the API
              const errorMessage = data.message || data.error || "Login failed";
              set({
                user: null,
                isAuthenticated: false,
                isLoading: false,
                error: errorMessage,
              });
              return; // Don't throw, just return
            }
            
            // Store tokens in token manager
            const { accessToken, refreshToken, expiresIn } = data.data;
            if (accessToken && refreshToken) {
              tokenManager.setTokens(accessToken, refreshToken, expiresIn || 900);
            }

            set({
              user: data.data.user,
              isAuthenticated: true,
              // Keep loading true during redirect
              isLoading: true,
              error: null,
            });
          } catch (error) {
            console.error("Login error:", error);
            
            // Check if this is a network/connection error
            let errorMessage = "Login failed";
            
            if (error instanceof TypeError && error.message.includes("fetch")) {
              errorMessage = "Failed to connect to server. Please check if the server is running.";
            } else if (error instanceof Error) {
              // Check for common connection error patterns
              const errorLower = error.message.toLowerCase();
              if (errorLower.includes("network") || 
                  errorLower.includes("failed to fetch") || 
                  errorLower.includes("connection") ||
                  errorLower.includes("econnrefused") ||
                  errorLower.includes("unable to connect")) {
                errorMessage = "Cannot connect to server. The server may be down or unreachable.";
              } else {
                errorMessage = error.message;
              }
            }
            
            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
              error: errorMessage,
            });
          }
        },

        register: async (data) => {
          set({ isLoading: true, error: null });
          try {
            const response = await fetch("/api/auth/register", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok) {
              throw new Error(result.message || "Registration failed");
            }

            set({
              isLoading: false,
              error: null,
            });
          } catch (error) {
            set({
              isLoading: false,
              error:
                error instanceof Error ? error.message : "Registration failed",
            });
            throw error;
          }
        },

        logout: async () => {
          set({ isLoading: true });
          try {
            // Get refresh token for logout
            const tokens = tokenManager.getTokens();
            
            await fetch("/api/auth/logout", { 
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ refreshToken: tokens?.refreshToken })
            });
            
            // Clear tokens from manager
            tokenManager.clearTokens();

            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
              error: null,
            });
          } catch (error) {
            console.error("Logout error:", error);
            // Even if logout fails, clear local state and tokens
            tokenManager.clearTokens();
            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
            });
          }
        },

        checkAuth: async () => {
          set({ isLoading: true });
          try {
            const response = await fetch("/api/auth/verify");
            const data = await response.json();

            if (response.ok && data.success) {
              set({
                user: data.data.user,
                isAuthenticated: true,
                isLoading: false,
                error: null,
              });
            } else {
              set({
                user: null,
                isAuthenticated: false,
                isLoading: false,
              });
            }
          } catch (error) {
            console.error("Auth check error:", error);
            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
            });
          }
        },
      }),
      {
        name: "auth-storage",
        partialize: (state) => ({ user: state.user }), // Only persist user data
      }
    ),
    { name: "auth-store" }
  )
);
