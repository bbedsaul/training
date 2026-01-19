'use client';

import { Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AISparkleButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'default' | 'lg' | 'icon';
}

export function AISparkleButton({
  onClick,
  isLoading = false,
  disabled = false,
  className,
  size = 'icon',
}: AISparkleButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size={size}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={cn(
        'text-purple-500 hover:text-purple-600 hover:bg-purple-50',
        'transition-all duration-200',
        isLoading && 'animate-pulse',
        className
      )}
      title="AI Suggestions"
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="h-4 w-4" />
      )}
    </Button>
  );
}
