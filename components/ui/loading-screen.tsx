"use client";

import { Logo } from "./logo";
import { cn } from "@/lib/utils";

interface LoadingScreenProps {
  className?: string;
  fullScreen?: boolean;
  text?: string;
}

export function LoadingScreen({
  className,
  fullScreen = true,
  text = "Loading...",
}: LoadingScreenProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center bg-background",
        fullScreen && "fixed inset-0 z-50",
        className
      )}
    >
      <div className="relative">
        <Logo size="xl" showText={false} className="animate-pulse" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-20 w-20 aspect-square animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
      <p className="mt-4 text-sm text-muted-foreground animate-pulse">{text}</p>
    </div>
  );
}
