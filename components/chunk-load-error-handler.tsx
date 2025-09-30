"use client";

import { useEffect } from "react";

/**
 * Handles chunk loading errors by automatically reloading the page
 * This fixes the "Loading chunk failed" error that occurs after deployments
 * when users have cached old chunks
 */
export function ChunkLoadErrorHandler() {
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      const error = event.error || event.message;
      const errorString = error?.toString() || "";

      // Check if it's a chunk loading error
      const isChunkError =
        errorString.includes("Loading chunk") ||
        errorString.includes("ChunkLoadError") ||
        errorString.includes("Failed to fetch dynamically imported module") ||
        (event.message && event.message.includes("chunk"));

      if (isChunkError) {
        console.warn("Chunk load error detected, reloading page...");

        // Prevent multiple reloads
        const hasReloaded = sessionStorage.getItem("chunk-reload");
        if (!hasReloaded) {
          sessionStorage.setItem("chunk-reload", "true");
          window.location.reload();
        } else {
          // If already reloaded once, clear the flag after 5 seconds
          setTimeout(() => {
            sessionStorage.removeItem("chunk-reload");
          }, 5000);
        }
      }
    };

    // Listen for unhandled errors
    window.addEventListener("error", handleError);

    // Listen for unhandled promise rejections
    window.addEventListener("unhandledrejection", (event) => {
      const error = event.reason?.toString() || "";
      if (
        error.includes("Loading chunk") ||
        error.includes("ChunkLoadError") ||
        error.includes("Failed to fetch dynamically imported module")
      ) {
        console.warn("Chunk load error detected (promise), reloading page...");
        const hasReloaded = sessionStorage.getItem("chunk-reload");
        if (!hasReloaded) {
          sessionStorage.setItem("chunk-reload", "true");
          window.location.reload();
        }
      }
    });

    return () => {
      window.removeEventListener("error", handleError);
    };
  }, []);

  return null;
}