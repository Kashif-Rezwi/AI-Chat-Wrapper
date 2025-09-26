'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Wifi, WifiOff, RefreshCw, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

type ConnectionStatus = 'online' | 'offline' | 'slow' | 'reconnecting';

interface ConnectionStatusProps {
  className?: string;
}

/**
 * Connection status indicator with retry functionality
 */
export function ConnectionStatus({ className }: ConnectionStatusProps) {
  const [status, setStatus] = useState<ConnectionStatus>('online');
  const [isRetrying, setIsRetrying] = useState(false);
  const { toast } = useToast();

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setStatus('online');
      toast({
        title: 'Connection Restored',
        description: 'You are back online.',
        variant: 'default',
      });
    };

    const handleOffline = () => {
      setStatus('offline');
      toast({
        title: 'Connection Lost',
        description: 'Please check your internet connection.',
        variant: 'destructive',
      });
    };

    // Set initial status
    setStatus(navigator.onLine ? 'online' : 'offline');

    // Listen for connection changes
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [toast]);

  // Test connection quality
  useEffect(() => {
    if (status === 'online') {
      const testConnection = async () => {
        try {
          const start = Date.now();
          const response = await fetch('/api/health', {
            method: 'GET',
            cache: 'no-cache',
          });
          const duration = Date.now() - start;

          if (response.ok) {
            if (duration > 3000) {
              setStatus('slow');
            } else {
              setStatus('online');
            }
          } else {
            setStatus('offline');
          }
        } catch (error) {
          console.error('Connection test failed:', error);
          setStatus('offline');
        }
      };

      // Test immediately and then every 30 seconds
      testConnection();
      const interval = setInterval(testConnection, 30000);

      return () => clearInterval(interval);
    }
  }, [status]);

  const handleRetry = async () => {
    setIsRetrying(true);
    setStatus('reconnecting');

    try {
      const response = await fetch('/api/health', {
        method: 'GET',
        cache: 'no-cache',
      });

      if (response.ok) {
        setStatus('online');
        toast({
          title: 'Connection Restored',
          description: 'Successfully reconnected to the server.',
          variant: 'default',
        });
      } else {
        setStatus('offline');
        toast({
          title: 'Connection Failed',
          description: 'Unable to connect to the server.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Retry connection failed:', error);
      setStatus('offline');
      toast({
        title: 'Connection Failed',
        description: 'Unable to connect to the server.',
        variant: 'destructive',
      });
    } finally {
      setIsRetrying(false);
    }
  };

  const getStatusConfig = () => {
    switch (status) {
      case 'online':
        return {
          icon: Wifi,
          color: 'text-green-500',
          text: 'Online',
          showRetry: false,
        };
      case 'slow':
        return {
          icon: AlertTriangle,
          color: 'text-yellow-500',
          text: 'Slow Connection',
          showRetry: true,
        };
      case 'offline':
        return {
          icon: WifiOff,
          color: 'text-red-500',
          text: 'Offline',
          showRetry: true,
        };
      case 'reconnecting':
        return {
          icon: RefreshCw,
          color: 'text-blue-500',
          text: 'Reconnecting...',
          showRetry: false,
        };
      default:
        return {
          icon: Wifi,
          color: 'text-gray-500',
          text: 'Unknown',
          showRetry: false,
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  // Don't show anything if online
  if (status === 'online') {
    return null;
  }

  return (
    <div
      className={cn(
        'flex items-center gap-2 px-3 py-2 bg-background border rounded-md shadow-sm',
        className
      )}
    >
      <Icon
        className={cn(
          'h-4 w-4',
          config.color,
          status === 'reconnecting' && 'animate-spin'
        )}
      />
      <span className="text-sm font-medium">{config.text}</span>
      
      {config.showRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleRetry}
          disabled={isRetrying}
          className="ml-2"
        >
          {isRetrying ? (
            <>
              <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
              Retrying...
            </>
          ) : (
            'Retry'
          )}
        </Button>
      )}
    </div>
  );
}
