"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/store";
import { usePathname, useRouter } from "next/navigation";
import { LoadingScreen } from "@/components/ui/loading-screen";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { checkAuth, isLoading } = useAuthStore();

  useEffect(() => {
    // Check authentication status on mount and route changes
    checkAuth().catch(console.error);
  }, [pathname, checkAuth]);

  // Show loading state while checking auth
  if (isLoading) {
    return <LoadingScreen text="Authenticating..." />;
  }

  return <>{children}</>;
}
