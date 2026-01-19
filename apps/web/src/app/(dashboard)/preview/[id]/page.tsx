'use client';

import { use } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useTraining } from '@/hooks/use-trainings';
import { cn } from '@/lib/utils';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function PreviewPage({ params }: PageProps) {
  const { id } = use(params);
  const { data: training, isLoading } = useTraining(id);

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-4 w-96 mb-8" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!training) {
    return (
      <div className="p-4 lg:p-8">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">Training not found</p>
            <Button asChild>
              <Link href="/trainings">Back to Trainings</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-primary text-primary-foreground py-8 px-4 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="text-primary-foreground/80 hover:text-primary-foreground mb-4"
          >
            <Link href={`/training/${id}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Editor
            </Link>
          </Button>
          <h1 className="text-3xl font-bold mb-2">{training.title}</h1>
          <p className="text-primary-foreground/80">{training.description}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 lg:p-8">
        <h2 className="text-xl font-semibold mb-6">Course Content</h2>

        {training.modules?.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground">No content yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {training.modules?.map((module, moduleIndex) => (
              <Card key={module.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-medium">
                      {moduleIndex + 1}
                    </span>
                    {module.title}
                  </CardTitle>
                  <CardDescription>{module.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {module.stickies?.map((sticky, stickyIndex) => (
                      <div
                        key={sticky.id}
                        className="border rounded-lg overflow-hidden"
                      >
                        <div className="p-4 bg-muted/30">
                          <h4 className="font-medium flex items-center gap-2">
                            <span className="text-muted-foreground text-sm">
                              {moduleIndex + 1}.{stickyIndex + 1}
                            </span>
                            {sticky.title}
                          </h4>
                          {sticky.description && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {sticky.description}
                            </p>
                          )}
                        </div>
                        {sticky.tasks && sticky.tasks.length > 0 && (
                          <div className="divide-y">
                            {sticky.tasks.map((task) => (
                              <div
                                key={task.id}
                                className="p-3 flex items-center justify-between hover:bg-muted/20 cursor-pointer"
                              >
                                <div className="flex items-center gap-3">
                                  <span
                                    className={cn(
                                      'text-xs px-2 py-0.5 rounded-full font-medium capitalize',
                                      task.type === 'video' &&
                                        'bg-blue-100 text-blue-700',
                                      task.type === 'document' &&
                                        'bg-green-100 text-green-700',
                                      task.type === 'assessment' &&
                                        'bg-purple-100 text-purple-700'
                                    )}
                                  >
                                    {task.type}
                                  </span>
                                  <span className="text-sm">{task.title}</span>
                                </div>
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
