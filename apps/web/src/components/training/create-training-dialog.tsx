'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { AIInput } from '@/components/ai/ai-input';
import { AITextarea } from '@/components/ai/ai-textarea';
import { useCreateTraining } from '@/hooks/use-trainings';

interface CreateTrainingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateTrainingDialog({
  open,
  onOpenChange,
}: CreateTrainingDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const router = useRouter();
  const { mutate, isPending } = useCreateTraining();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    mutate(
      { title, description },
      {
        onSuccess: (training) => {
          setTitle('');
          setDescription('');
          onOpenChange(false);
          router.push(`/training/${training.id}`);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Training</DialogTitle>
            <DialogDescription>
              Give your training a title and description to get started.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <AIInput
                id="title"
                field="title"
                placeholder="Enter training title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onValueChange={setTitle}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <AITextarea
                id="description"
                field="description"
                placeholder="Describe what this training covers..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onValueChange={setDescription}
                rows={4}
                context={{ title }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !title.trim()}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Training
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
