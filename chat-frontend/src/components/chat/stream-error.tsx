'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AlertTriangle, RefreshCw, ExternalLink, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StreamErrorProps {
  error: string;
  onRetry?: () => void;
  onContactSupport?: () => void;
  className?: string;
}

/**
 * Error display component with recovery options
 */
export function StreamError({
  error,
  onRetry,
  onContactSupport,
  className,
}: StreamErrorProps) {
  const getErrorType = (error: string) => {
    if (error.includes('Streaming failed') || error.includes('AI service')) {
      return 'ai-service';
    }
    if (error.includes('Authentication') || error.includes('Unauthorized')) {
      return 'auth';
    }
    if (error.includes('Network') || error.includes('fetch')) {
      return 'network';
    }
    if (error.includes('Rate limit') || error.includes('429')) {
      return 'rate-limit';
    }
    return 'unknown';
  };

  const errorType = getErrorType(error);

  const getErrorConfig = () => {
    switch (errorType) {
      case 'ai-service':
        return {
          title: 'AI Service Unavailable',
          description: 'The AI service is currently experiencing issues.',
          suggestions: [
            'The backend may need AI provider keys configured',
            'Check if the AI provider service is operational',
            'Verify backend configuration and logs',
          ],
          showRetry: true,
          retryText: 'Try Again',
        };
      case 'auth':
        return {
          title: 'Authentication Error',
          description: 'There was an issue with your authentication.',
          suggestions: [
            'Try refreshing the page to renew your session',
            'Log out and log back in',
            'Clear your browser cache and cookies',
          ],
          showRetry: false,
          retryText: 'Refresh Page',
        };
      case 'network':
        return {
          title: 'Connection Error',
          description: 'Unable to connect to the server.',
          suggestions: [
            'Check your internet connection',
            'Try refreshing the page',
            'The server may be temporarily unavailable',
          ],
          showRetry: true,
          retryText: 'Retry Connection',
        };
      case 'rate-limit':
        return {
          title: 'Rate Limit Exceeded',
          description: 'You have made too many requests.',
          suggestions: [
            'Wait a few minutes before trying again',
            'Consider upgrading your plan for higher limits',
            'Reduce the frequency of your requests',
          ],
          showRetry: true,
          retryText: 'Try Again Later',
        };
      default:
        return {
          title: 'Unexpected Error',
          description: 'An unexpected error occurred.',
          suggestions: [
            'Try refreshing the page',
            'Check your internet connection',
            'Contact support if the issue persists',
          ],
          showRetry: true,
          retryText: 'Try Again',
        };
    }
  };

  const config = getErrorConfig();

  const handleRetry = () => {
    if (errorType === 'auth') {
      window.location.reload();
    } else if (onRetry) {
      onRetry();
    }
  };

  return (
    <Card className={cn('p-4 border-destructive/20 bg-destructive/5', className)}>
      <div className="flex items-start space-x-3">
        <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
        
        <div className="flex-1 space-y-3">
          <div>
            <h3 className="font-semibold text-destructive">{config.title}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {config.description}
            </p>
            
            {/* Show actual error message */}
            <details className="mt-2">
              <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                Show technical details
              </summary>
              <pre className="text-xs text-muted-foreground mt-1 p-2 bg-muted rounded font-mono overflow-x-auto">
                {error}
              </pre>
            </details>
          </div>

          {/* Suggestions */}
          <div>
            <h4 className="text-sm font-medium mb-2">What you can try:</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              {config.suggestions.map((suggestion, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <span className="text-xs mt-1">•</span>
                  <span>{suggestion}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action buttons */}
          <div className="flex items-center space-x-2 pt-2">
            {config.showRetry && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleRetry}
                className="h-8"
              >
                <RefreshCw className="h-3 w-3 mr-2" />
                {config.retryText}
              </Button>
            )}

            {onContactSupport && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onContactSupport}
                className="h-8"
              >
                <MessageCircle className="h-3 w-3 mr-2" />
                Contact Support
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open('https://status.example.com', '_blank')}
              className="h-8"
            >
              <ExternalLink className="h-3 w-3 mr-2" />
              Service Status
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
