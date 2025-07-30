import { useCallback, useEffect, useRef } from 'react';

/**
 * A hook that provides a safe setTimeout that automatically cleans up on unmount
 */
export function useSafeTimeout() {
  const timeoutIds = useRef<Set<NodeJS.Timeout>>(new Set());

  const setSafeTimeout = useCallback((callback: () => void, delay: number) => {
    const timeoutId = setTimeout(() => {
      callback();
      timeoutIds.current.delete(timeoutId);
    }, delay);
    
    timeoutIds.current.add(timeoutId);
    return timeoutId;
  }, []);

  const clearSafeTimeout = useCallback((timeoutId: NodeJS.Timeout) => {
    clearTimeout(timeoutId);
    timeoutIds.current.delete(timeoutId);
  }, []);

  // Clean up all timeouts on unmount
  useEffect(() => {
    return () => {
      timeoutIds.current.forEach(id => clearTimeout(id));
      timeoutIds.current.clear();
    };
  }, []);

  return { setSafeTimeout, clearSafeTimeout };
}