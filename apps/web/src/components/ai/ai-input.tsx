'use client';

import { forwardRef } from 'react';
import { Input } from '@/components/ui/input';
import { AISuggestionsPopover } from './ai-suggestions-popover';
import { cn } from '@/lib/utils';

interface AIInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  field: string;
  context?: Record<string, unknown>;
  onValueChange?: (value: string) => void;
  showAI?: boolean;
}

export const AIInput = forwardRef<HTMLInputElement, AIInputProps>(
  (
    {
      field,
      context,
      onValueChange,
      showAI = true,
      className,
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const handleApplySuggestion = (suggestion: string) => {
      if (onValueChange) {
        onValueChange(suggestion);
      }
    };

    return (
      <div className="relative">
        <Input
          ref={ref}
          value={value}
          onChange={onChange}
          className={cn('pr-10', className)}
          {...props}
        />
        {showAI && (
          <div className="absolute right-1 top-1/2 -translate-y-1/2">
            <AISuggestionsPopover
              field={field}
              currentValue={String(value || '')}
              context={context}
              onApply={handleApplySuggestion}
            />
          </div>
        )}
      </div>
    );
  }
);

AIInput.displayName = 'AIInput';
