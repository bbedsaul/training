'use client';

import { forwardRef } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { AISuggestionsPopover } from './ai-suggestions-popover';
import { cn } from '@/lib/utils';

interface AITextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  field: string;
  context?: Record<string, unknown>;
  onValueChange?: (value: string) => void;
  showAI?: boolean;
}

export const AITextarea = forwardRef<HTMLTextAreaElement, AITextareaProps>(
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
        <Textarea
          ref={ref}
          value={value}
          onChange={onChange}
          className={cn('pr-10', className)}
          {...props}
        />
        {showAI && (
          <div className="absolute right-2 top-2">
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

AITextarea.displayName = 'AITextarea';
