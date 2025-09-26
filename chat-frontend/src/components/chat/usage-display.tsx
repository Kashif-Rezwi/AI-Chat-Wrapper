'use client';

import { StreamMetadata } from '@/types/chat';
import { cn } from '@/lib/utils';

interface UsageDisplayProps {
  usage: StreamMetadata;
  className?: string;
}

/**
 * Display token usage information with cost estimation
 */
export function UsageDisplay({ usage, className }: UsageDisplayProps) {
  // Rough cost estimation (these are example rates, adjust based on your provider)
  const estimateTokenCost = (tokens: number, isCompletion = false): number => {
    // Example rates per 1K tokens (adjust based on your AI provider)
    const promptRate = 0.0015; // $0.0015 per 1K prompt tokens
    const completionRate = 0.002; // $0.002 per 1K completion tokens
    
    const rate = isCompletion ? completionRate : promptRate;
    return (tokens / 1000) * rate;
  };

  const promptCost = estimateTokenCost(usage.promptTokens, false);
  const completionCost = estimateTokenCost(usage.completionTokens, true);
  const totalCost = promptCost + completionCost;

  return (
    <div
      className={cn(
        'flex items-center justify-between text-xs text-muted-foreground bg-muted/30 px-3 py-2 rounded-md border',
        className
      )}
    >
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-1">
          <span className="font-medium">Tokens:</span>
          <span>{usage.promptTokens.toLocaleString()} prompt</span>
          <span>+</span>
          <span>{usage.completionTokens.toLocaleString()} completion</span>
          <span>=</span>
          <span className="font-medium">{usage.totalTokens.toLocaleString()} total</span>
        </div>
        
        {totalCost > 0 && (
          <div className="flex items-center space-x-1">
            <span className="font-medium">Est. Cost:</span>
            <span>${totalCost.toFixed(4)}</span>
          </div>
        )}
      </div>

      <div className="flex items-center space-x-2">
        {/* Token efficiency indicator */}
        <div className="flex items-center space-x-1">
          <span>Efficiency:</span>
          <div
            className={cn(
              'w-2 h-2 rounded-full',
              usage.completionTokens / usage.promptTokens > 2
                ? 'bg-green-500' // Good efficiency
                : usage.completionTokens / usage.promptTokens > 1
                ? 'bg-yellow-500' // Average efficiency
                : 'bg-red-500' // Low efficiency
            )}
          />
        </div>
      </div>
    </div>
  );
}
