'use client';

import { useState } from 'react';
import { Sparkles, Loader2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { AITextarea } from '@/components/ai/ai-textarea';
import {
  useCreateGenerationJob,
  useGenerationJobs,
  useCancelGenerationJob,
  type GenerationJobResponse,
} from '@/hooks/use-ai';
import { cn } from '@/lib/utils';

export default function AIGeneratorPage() {
  const [prompt, setPrompt] = useState('');
  const [context, setContext] = useState('');

  const { data: jobs, isLoading: jobsLoading } = useGenerationJobs();
  const createJobMutation = useCreateGenerationJob();
  const cancelJobMutation = useCancelGenerationJob();

  const handleGenerate = () => {
    createJobMutation.mutate(
      {
        type: 'full_training',
        prompt,
        context,
      },
      {
        onSuccess: () => {
          setPrompt('');
          setContext('');
        },
      }
    );
  };

  const activeJobs = jobs?.filter(
    (job) => job.status === 'pending' || job.status === 'processing'
  );
  const completedJobs = jobs?.filter(
    (job) => job.status === 'completed' || job.status === 'failed'
  );

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">AI Training Generator</h1>
        <p className="text-muted-foreground">
          Generate complete training content using AI
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              Generate New Training
            </CardTitle>
            <CardDescription>
              Describe the training you want to create and let AI do the rest
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="prompt">What training do you want to create?</Label>
              <AITextarea
                id="prompt"
                field="training_prompt"
                placeholder="e.g., A comprehensive onboarding training for new software engineers covering company culture, development practices, and tools..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onValueChange={setPrompt}
                rows={4}
                showAI={false}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="context">Additional Context (optional)</Label>
              <AITextarea
                id="context"
                field="training_context"
                placeholder="e.g., Target audience is junior developers. Focus on practical exercises. Include assessments after each module..."
                value={context}
                onChange={(e) => setContext(e.target.value)}
                onValueChange={setContext}
                rows={3}
                showAI={false}
              />
            </div>
            <Button
              onClick={handleGenerate}
              disabled={!prompt.trim() || createJobMutation.isPending}
              className="w-full bg-purple-600 hover:bg-purple-700"
            >
              {createJobMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Starting Generation...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Training
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {activeJobs && activeJobs.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Active Jobs</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {activeJobs.map((job) => (
                  <JobCard
                    key={job.jobId}
                    job={job}
                    onCancel={() => cancelJobMutation.mutate(job.jobId)}
                  />
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Jobs</CardTitle>
            </CardHeader>
            <CardContent>
              {jobsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : completedJobs?.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No generation jobs yet
                </p>
              ) : (
                <div className="space-y-3">
                  {completedJobs?.slice(0, 5).map((job) => (
                    <JobCard key={job.jobId} job={job} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function JobCard({
  job,
  onCancel,
}: {
  job: GenerationJobResponse;
  onCancel?: () => void;
}) {
  const statusConfig = {
    pending: {
      icon: Clock,
      color: 'text-yellow-500',
      label: 'Pending',
    },
    processing: {
      icon: Loader2,
      color: 'text-blue-500',
      label: 'Processing',
    },
    completed: {
      icon: CheckCircle,
      color: 'text-green-500',
      label: 'Completed',
    },
    failed: {
      icon: XCircle,
      color: 'text-red-500',
      label: 'Failed',
    },
  };

  const config = statusConfig[job.status];
  const Icon = config.icon;
  const isActive = job.status === 'pending' || job.status === 'processing';

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border">
      <Icon
        className={cn(
          'h-5 w-5',
          config.color,
          job.status === 'processing' && 'animate-spin'
        )}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium capitalize">
            {job.type.replace('_', ' ')}
          </p>
          <span className={cn('text-xs', config.color)}>{config.label}</span>
        </div>
        {isActive && job.progress !== undefined && (
          <Progress value={job.progress} className="h-1.5 mt-2" />
        )}
        <p className="text-xs text-muted-foreground mt-1">
          {new Date(job.createdAt).toLocaleString()}
        </p>
      </div>
      {isActive && onCancel && (
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      )}
    </div>
  );
}
