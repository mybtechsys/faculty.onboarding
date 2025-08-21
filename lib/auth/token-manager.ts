"use client";

import { toast } from "sonner";

interface TokenRefreshResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  refreshExpiresIn: number;
}

class TokenManager {
  private refreshPromise: Promise<TokenRefreshResponse> | null = null;
  private refreshTimer: NodeJS.Timeout | null = null;
  private readonly TOKEN_REFRESH_BUFFER = 60000; // Refresh 1 minute before expiry
  
  /**
   * Get stored tokens from localStorage
   */
  getTokens() {
    if (typeof window === "undefined") return null;
    
    const accessToken = localStorage.getItem("access-token");
    const refreshToken = localStorage.getItem("refresh-token");
    const expiresAt = localStorage.getItem("token-expires-at");
    
    return {
      accessToken,
      refreshToken,
      expiresAt: expiresAt ? parseInt(expiresAt) : null
    };
  }
  
  /**
   * Store tokens in localStorage
   */
  setTokens(accessToken: string, refreshToken: string, expiresIn: number) {
    if (typeof window === "undefined") return;
    
    localStorage.setItem("access-token", accessToken);
    localStorage.setItem("refresh-token", refreshToken);
    
    // Calculate and store expiration time
    const expiresAt = Date.now() + (expiresIn * 1000);
    localStorage.setItem("token-expires-at", expiresAt.toString());
    
    // Schedule automatic refresh
    this.scheduleRefresh(expiresIn * 1000);
  }
  
  /**
   * Clear all stored tokens
   */
  clearTokens() {
    if (typeof window === "undefined") return;
    
    localStorage.removeItem("access-token");
    localStorage.removeItem("refresh-token");
    localStorage.removeItem("token-expires-at");
    
    // Clear refresh timer
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
  }
  
  /**
   * Check if access token is expired or about to expire
   */
  isTokenExpired(): boolean {
    const tokens = this.getTokens();
    if (!tokens?.expiresAt) return true;
    
    // Check if token expires within the buffer time
    return Date.now() >= tokens.expiresAt - this.TOKEN_REFRESH_BUFFER;
  }
  
  /**
   * Schedule automatic token refresh
   */
  private scheduleRefresh(expiresInMs: number) {
    // Clear existing timer
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }
    
    // Schedule refresh before token expires
    const refreshTime = Math.max(0, expiresInMs - this.TOKEN_REFRESH_BUFFER);
    
    this.refreshTimer = setTimeout(() => {
      this.refreshToken().catch(error => {
        console.error("Automatic token refresh failed:", error);
      });
    }, refreshTime);
  }
  
  /**
   * Refresh the access token using the refresh token
   */
  async refreshToken(): Promise<TokenRefreshResponse> {
    // If a refresh is already in progress, return the existing promise
    if (this.refreshPromise) {
      return this.refreshPromise;
    }
    
    const tokens = this.getTokens();
    
    if (!tokens?.refreshToken) {
      throw new Error("No refresh token available");
    }
    
    // Create refresh promise to prevent concurrent refreshes
    this.refreshPromise = this.performRefresh(tokens.refreshToken);
    
    try {
      const result = await this.refreshPromise;
      return result;
    } finally {
      // Clear the promise after completion
      this.refreshPromise = null;
    }
  }
  
  /**
   * Perform the actual token refresh
   */
  private async performRefresh(refreshToken: string): Promise<TokenRefreshResponse> {
    try {
      const response = await fetch("/api/auth/refresh", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
      });
      
      if (!response.ok) {
        // If refresh fails, clear tokens and redirect to login
        this.clearTokens();
        
        if (response.status === 401) {
          toast.error("Session expired. Please login again.");
          window.location.href = "/login";
        }
        
        throw new Error("Failed to refresh token");
      }
      
      const data = await response.json();
      const tokenData = data.data;
      
      // Store new tokens
      this.setTokens(
        tokenData.accessToken,
        tokenData.refreshToken,
        tokenData.expiresIn
      );
      
      return tokenData;
    } catch (error) {
      // Clear tokens on error
      this.clearTokens();
      throw error;
    }
  }
  
  /**
   * Initialize token manager
   */
  init() {
    if (typeof window === "undefined") return;
    
    const tokens = this.getTokens();
    
    if (tokens?.expiresAt && tokens.accessToken) {
      // Calculate remaining time
      const remainingTime = tokens.expiresAt - Date.now();
      
      if (remainingTime > 0) {
        // Schedule refresh for existing token
        this.scheduleRefresh(remainingTime);
      } else if (tokens.refreshToken) {
        // Token expired, refresh immediately
        this.refreshToken().catch(error => {
          console.error("Initial token refresh failed:", error);
        });
      }
    }
  }
}

// Create singleton instance
const tokenManager = new TokenManager();

// Initialize on module load
if (typeof window !== "undefined") {
  tokenManager.init();
}

export default tokenManager;