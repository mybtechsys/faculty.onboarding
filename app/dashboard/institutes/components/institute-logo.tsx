"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Building2 } from "lucide-react";

interface InstituteLogoProps {
  logoUrl?: string | null;
  instituteName: string;
  fallbackUrl?: string;
  className?: string;
  onClick?: () => void;
  useFallbackIcon?: boolean;
}

// Default fallback logo - we'll now use icon instead
const DEFAULT_FALLBACK = "/brand/btechlogo-small.png";

// Cache for failed URLs to prevent repeated loading attempts
const failedUrlCache = new Set<string>();

// Clear cache after 5 minutes to allow retry
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const cacheTimers = new Map<string, NodeJS.Timeout>();

export function InstituteLogo({
  logoUrl,
  instituteName,
  fallbackUrl = DEFAULT_FALLBACK,
  className = "w-full h-full object-contain",
  onClick,
  useFallbackIcon = true,
}: InstituteLogoProps) {
  // Check if we should use icon fallback
  const shouldUseIcon = !logoUrl || failedUrlCache.has(logoUrl || '');
  
  const [imageSrc, setImageSrc] = useState<string | null>(
    shouldUseIcon ? null : logoUrl
  );
  const [useIcon, setUseIcon] = useState(shouldUseIcon);
  const [isLoading, setIsLoading] = useState(!shouldUseIcon && !!logoUrl);
  const attemptedUrlRef = useRef<string | null>(null);

  // Reset when logoUrl changes
  useEffect(() => {
    if (logoUrl && logoUrl !== attemptedUrlRef.current) {
      attemptedUrlRef.current = logoUrl;
      
      // Check cache first
      if (failedUrlCache.has(logoUrl)) {
        setImageSrc(null);
        setUseIcon(true);
        setIsLoading(false);
      } else {
        setImageSrc(logoUrl);
        setUseIcon(false);
        setIsLoading(true);
      }
    } else if (!logoUrl) {
      setImageSrc(null);
      setUseIcon(true);
      setIsLoading(false);
    }
  }, [logoUrl]);

  const handleError = useCallback(() => {
    // Prevent infinite loops and cache failed URLs
    if (!useIcon && imageSrc) {
      console.warn(`Failed to load logo for ${instituteName}, using icon fallback`);
      
      // Add to failed cache
      if (imageSrc) {
        failedUrlCache.add(imageSrc);
        
        // Clear from cache after duration
        const existingTimer = cacheTimers.get(imageSrc);
        if (existingTimer) clearTimeout(existingTimer);
        
        const timer = setTimeout(() => {
          failedUrlCache.delete(imageSrc);
          cacheTimers.delete(imageSrc);
        }, CACHE_DURATION);
        
        cacheTimers.set(imageSrc, timer);
      }
      
      setUseIcon(true);
      setImageSrc(null);
      setIsLoading(false);
    }
  }, [useIcon, imageSrc, instituteName]);

  const handleLoad = useCallback(() => {
    setIsLoading(false);
  }, []);

  // Render icon or image based on state
  return (
    <div 
      className="w-12 h-12 border-2 border-gray-200 rounded-lg flex items-center justify-center overflow-hidden cursor-pointer hover:border-gray-400 transition-colors relative bg-gray-50"
      onClick={onClick}
      title={onClick ? "Click to edit logo" : instituteName}
    >
      {isLoading && (
        <div className="absolute inset-0 bg-gray-100 animate-pulse" />
      )}
      
      {useIcon ? (
        <Building2 
          className="w-6 h-6 text-gray-400"
          aria-label={`${instituteName} logo`}
        />
      ) : imageSrc ? (
        <img
          src={imageSrc}
          alt={`${instituteName} logo`}
          className={className}
          onError={handleError}
          onLoad={handleLoad}
          loading="lazy"
          // Prevent browser from repeatedly trying to load broken images
          referrerPolicy="no-referrer"
        />
      ) : null}
    </div>
  );
}