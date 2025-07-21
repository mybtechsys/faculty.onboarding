"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function DashboardError({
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
    <div className="container max-w-2xl py-10">
      <Card className="p-8">
        <div className="flex flex-col items-center space-y-6 text-center">
          <div className="relative">
            <AlertTriangle className="h-20 w-20 text-destructive/50" />
            <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-destructive/10 flex items-center justify-center animate-pulse">
              <span className="text-lg font-bold text-destructive">!</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tighter">Something went wrong!</h1>
            <p className="text-muted-foreground max-w-[400px] mx-auto">
              An error occurred while loading this page. This could be a temporary issue.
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
                Dashboard Home
              </Link>
            </Button>
          </div>

          {error.digest && (
            <div className="text-xs text-muted-foreground">
              Error Reference: {error.digest}
            </div>
          )}
          
          <details className="text-xs text-muted-foreground max-w-full">
            <summary className="cursor-pointer hover:text-foreground">
              Show error details
            </summary>
            <pre className="mt-2 text-left overflow-auto p-4 bg-muted rounded">
              {error.message}
            </pre>
          </details>
        </div>
      </Card>
    </div>
  );
}