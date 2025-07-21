"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="flex flex-col items-center space-y-6 text-center">
        <div className="relative">
          <AlertTriangle className="h-24 w-24 text-destructive/50" />
          <div className="absolute -bottom-2 -right-2 h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center animate-pulse">
            <span className="text-xl font-bold text-destructive">!</span>
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tighter">Something went wrong!</h1>
          <p className="text-muted-foreground max-w-[500px] mx-auto">
            An unexpected error occurred while processing your request. 
            Please try again or contact support if the problem persists.
          </p>
        </div>

        <div className="flex gap-4">
          <Button variant="outline" onClick={reset}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
          
          <Button asChild>
            <Link href="/dashboard">
              <Home className="mr-2 h-4 w-4" />
              Go to Dashboard
            </Link>
          </Button>
        </div>

        {error.digest && (
          <div className="text-xs text-muted-foreground">
            Error ID: {error.digest}
          </div>
        )}
      </div>
    </div>
  );
}