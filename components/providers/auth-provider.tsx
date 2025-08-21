"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/store";
import { usePathname, useRouter } from "next/navigation";
import { LoadingScreen } from "@/components/ui/loading-screen";

interface AuthProviderProps {
  children: React.ReactNode;
}

// Define public routes that don't require authentication
const PUBLIC_ROUTES = ["/", "/login", "/register", "/forgot-password"];

export function AuthProvider({ children }: AuthProviderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { checkAuth, isLoading } = useAuthStore();

  useEffect(() => {
    // Skip auth check for public routes
    if (PUBLIC_ROUTES.includes(pathname)) {
      return;
    }
    
    // Check authentication status on mount and route changes
    checkAuth().catch(console.error);
  }, [pathname, checkAuth]);

  // Show loading state while checking auth (but not on public routes)
  if (isLoading && !PUBLIC_ROUTES.includes(pathname)) {
    return <LoadingScreen text="Authenticating..." />;
  }

  return <>{children}</>;
}
