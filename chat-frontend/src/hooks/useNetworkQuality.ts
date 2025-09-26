'use client';

import { useState, useEffect, useCallback } from 'react';

export type NetworkQuality = 'excellent' | 'good' | 'fair' | 'poor' | 'offline';

interface NetworkQualityState {
  quality: NetworkQuality;
  isOnline: boolean;
  latency: number | null;
  lastChecked: Date | null;
}

interface UseNetworkQualityOptions {
  checkInterval?: number;
  enabled?: boolean;
}

/**
 * Monitor network quality and connection status
 */
export function useNetworkQuality({
  checkInterval = 30000, // 30 seconds
  enabled = true,
}: UseNetworkQualityOptions = {}) {
  const [state, setState] = useState<NetworkQualityState>({
    quality: 'good',
    isOnline: navigator?.onLine ?? true,
    latency: null,
    lastChecked: null,
  });

  /**
   * Test network latency by pinging a lightweight endpoint
   */
  const testLatency = useCallback(async (): Promise<number> => {
    const start = performance.now();
    
    try {
      // Create abort controller with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch('/api/health', {
        method: 'HEAD', // Use HEAD to minimize data transfer
        cache: 'no-cache',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      const end = performance.now();
      const latency = end - start;
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      return latency;
    } catch (error) {
      // Don't log errors in production to avoid console spam
      if (process.env.NODE_ENV === 'development') {
        console.error('Latency test failed:', error);
      }
      throw error;
    }
  }, []);

  /**
   * Determine network quality based on latency
   */
  const getQualityFromLatency = (latency: number): NetworkQuality => {
    if (latency < 100) return 'excellent';
    if (latency < 300) return 'good';
    if (latency < 1000) return 'fair';
    return 'poor';
  };

  /**
   * Perform network quality check
   */
  const checkNetworkQuality = useCallback(async () => {
    if (!enabled) return;

    try {
      const latency = await testLatency();
      const quality = getQualityFromLatency(latency);
      
      setState((prev) => ({
        ...prev,
        quality,
        latency,
        lastChecked: new Date(),
        isOnline: true,
      }));
    } catch (error) {
      console.error('Network quality check failed:', error);
      
      setState((prev) => ({
        ...prev,
        quality: 'offline',
        latency: null,
        lastChecked: new Date(),
        isOnline: false,
      }));
    }
  }, [enabled, testLatency]);

  /**
   * Handle online/offline events
   */
  useEffect(() => {
    if (!enabled) return;

    const handleOnline = () => {
      setState((prev) => ({ ...prev, isOnline: true }));
      // Check quality immediately when coming back online
      checkNetworkQuality();
    };

    const handleOffline = () => {
      setState((prev) => ({
        ...prev,
        isOnline: false,
        quality: 'offline',
        latency: null,
      }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [enabled, checkNetworkQuality]);

  /**
   * Set up periodic network quality checks
   */
  useEffect(() => {
    if (!enabled) return;

    // Initial check
    checkNetworkQuality();

    // Set up interval
    const interval = setInterval(checkNetworkQuality, checkInterval);

    return () => clearInterval(interval);
  }, [enabled, checkInterval, checkNetworkQuality]);

  /**
   * Manual network quality check
   */
  const recheckQuality = useCallback(() => {
    return checkNetworkQuality();
  }, [checkNetworkQuality]);

  /**
   * Get quality description
   */
  const getQualityDescription = (quality: NetworkQuality): string => {
    switch (quality) {
      case 'excellent':
        return 'Excellent connection';
      case 'good':
        return 'Good connection';
      case 'fair':
        return 'Fair connection - may affect streaming';
      case 'poor':
        return 'Poor connection - streaming may be slow';
      case 'offline':
        return 'No connection';
      default:
        return 'Unknown connection quality';
    }
  };

  /**
   * Get quality color for UI indicators
   */
  const getQualityColor = (quality: NetworkQuality): string => {
    switch (quality) {
      case 'excellent':
        return 'text-green-500';
      case 'good':
        return 'text-blue-500';
      case 'fair':
        return 'text-yellow-500';
      case 'poor':
        return 'text-orange-500';
      case 'offline':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  /**
   * Check if quality is good enough for streaming
   */
  const isGoodForStreaming = state.quality === 'excellent' || state.quality === 'good';

  return {
    ...state,
    recheckQuality,
    getQualityDescription,
    getQualityColor,
    isGoodForStreaming,
  };
}
