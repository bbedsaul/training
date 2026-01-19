'use client';

import { useState } from 'react';
import { Sparkles, Expand, RefreshCw, FileText, Loader2 } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { AISparkleButton } from './ai-sparkle-button';
import { useAISuggestion, type SuggestionAction } from '@/hooks/use-ai';

interface AISuggestionsPopoverProps {
  field: string;
  currentValue: string;
  context?: Record<string, unknown>;
  onApply: (suggestion: string) => void;
  disabled?: boolean;
}

const actions: { action: SuggestionAction; label: string; icon: typeof Sparkles }[] = [
  { action: 'suggest', label: 'Suggest', icon: Sparkles },
  { action: 'expand', label: 'Expand', icon: Expand },
  { action: 'rewrite', label: 'Rewrite', icon: RefreshCw },
  { action: 'summarize', label: 'Summarize', icon: FileText },
];

export function AISuggestionsPopover({
  field,
  currentValue,
  context,
  onApply,
  disabled = false,
}: AISuggestionsPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const { mutate, isPending } = useAISuggestion();

  const handleAction = (action: SuggestionAction) => {
    mutate(
      {
        action,
        field,
        currentValue,
        context,
      },
      {
        onSuccess: (data) => {
          setSuggestion(data.suggestion);
        },
      }
    );
  };

  const handleApply = () => {
    if (suggestion) {
      onApply(suggestion);
      setSuggestion(null);
      setIsOpen(false);
    }
  };

  const handleClose = () => {
    setSuggestion(null);
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <span>
          <AISparkleButton
            onClick={() => setIsOpen(true)}
            isLoading={isPending}
            disabled={disabled}
          />
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-500" />
            <h4 className="font-medium">AI Suggestions</h4>
          </div>

          {!suggestion ? (
            <div className="grid grid-cols-2 gap-2">
              {actions.map(({ action, label, icon: Icon }) => (
                <Button
                  key={action}
                  variant="outline"
                  size="sm"
                  onClick={() => handleAction(action)}
                  disabled={isPending || (!currentValue && action !== 'suggest')}
                  className="justify-start"
                >
                  {isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Icon className="mr-2 h-4 w-4" />
                  )}
                  {label}
                </Button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-md border bg-muted/50 p-3 text-sm max-h-40 overflow-y-auto">
                {suggestion}
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleApply}
                  className="flex-1 bg-purple-600 hover:bg-purple-700"
                >
                  Apply
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSuggestion(null)}
                >
                  Try Again
                </Button>
                <Button size="sm" variant="ghost" onClick={handleClose}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
