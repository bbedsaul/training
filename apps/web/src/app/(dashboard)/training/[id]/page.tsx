'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  ChevronDown,
  ChevronRight,
  MoreVertical,
  Save,
  Eye,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AITextarea } from '@/components/ai/ai-textarea';
import { useTraining, useUpdateTraining, type Module, type Sticky, type Task } from '@/hooks/use-trainings';
import { useCreateModule, useDeleteModule, useUpdateModule } from '@/hooks/use-modules';
import { useCreateSticky, useUpdateSticky } from '@/hooks/use-stickies';
import { useCreateTask, useUpdateTask } from '@/hooks/use-tasks';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function TrainingEditorPage({ params }: PageProps) {
  const { id } = use(params);
  const { data: training, isLoading } = useTraining(id);
  const updateMutation = useUpdateTraining();
  const createModuleMutation = useCreateModule();
  const deleteModuleMutation = useDeleteModule();
  const updateModuleMutation = useUpdateModule();
  const createStickyMutation = useCreateSticky();
  const updateStickyMutation = useUpdateSticky();
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();
  const { toast } = useToast();

  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [expandedStickies, setExpandedStickies] = useState<Set<string>>(new Set());
  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const toggleModule = (moduleId: string) => {
    const next = new Set(expandedModules);
    if (next.has(moduleId)) {
      next.delete(moduleId);
    } else {
      next.add(moduleId);
    }
    setExpandedModules(next);
  };

  const toggleSticky = (stickyId: string) => {
    const next = new Set(expandedStickies);
    if (next.has(stickyId)) {
      next.delete(stickyId);
    } else {
      next.add(stickyId);
    }
    setExpandedStickies(next);
  };

  const handleSaveTitle = () => {
    if (training && title !== training.title) {
      updateMutation.mutate({ id, data: { title } });
    }
    setEditingTitle(false);
  };

  const handleSaveDescription = () => {
    if (training && description !== training.description) {
      updateMutation.mutate({ id, data: { description } });
      setHasUnsavedChanges(false);
    }
  };

  const handleSave = () => {
    const updates: { title?: string; description?: string } = {};

    if (title && title !== training?.title) {
      updates.title = title;
    }
    if (description && description !== training?.description) {
      updates.description = description;
    }

    if (Object.keys(updates).length > 0) {
      updateMutation.mutate(
        { id, data: updates },
        {
          onSuccess: () => {
            toast({ title: 'Saved', description: 'Training updated successfully' });
            setHasUnsavedChanges(false);
          },
          onError: (error) => {
            toast({ title: 'Error', description: error.message, variant: 'destructive' });
          },
        }
      );
    } else {
      toast({ title: 'No changes', description: 'Nothing to save' });
    }
  };

  const handleAddModule = () => {
    const moduleCount = training?.modules?.length || 0;
    createModuleMutation.mutate(
      {
        trainingId: id,
        title: `Module ${moduleCount + 1}`,
        orderIndex: moduleCount,
      },
      {
        onSuccess: (newModule) => {
          toast({ title: 'Module added', description: `Created "${newModule.title}"` });
          setExpandedModules((prev) => new Set([...prev, newModule.id]));
        },
        onError: (error) => {
          toast({ title: 'Error', description: error.message, variant: 'destructive' });
        },
      }
    );
  };

  const handleDeleteModule = (moduleId: string, moduleTitle: string) => {
    deleteModuleMutation.mutate(
      { id: moduleId, trainingId: id },
      {
        onSuccess: () => {
          toast({ title: 'Module deleted', description: `Deleted "${moduleTitle}"` });
        },
        onError: (error) => {
          toast({ title: 'Error', description: error.message, variant: 'destructive' });
        },
      }
    );
  };

  const handleAddSticky = (moduleId: string, stickyCount: number) => {
    createStickyMutation.mutate(
      {
        moduleId,
        title: `Sticky ${stickyCount + 1}`,
        orderIndex: stickyCount,
      },
      {
        onSuccess: (newSticky) => {
          toast({ title: 'Sticky added', description: `Created "${newSticky.title}"` });
          setExpandedStickies((prev) => new Set([...prev, newSticky.id]));
        },
        onError: (error) => {
          toast({ title: 'Error', description: error.message, variant: 'destructive' });
        },
      }
    );
  };

  const handleAddTask = (stickyId: string, taskCount: number) => {
    createTaskMutation.mutate(
      {
        stickyId,
        title: `Task ${taskCount + 1}`,
        type: 'document',
        content: {},
        orderIndex: taskCount,
      },
      {
        onSuccess: (newTask) => {
          toast({ title: 'Task added', description: `Created "${newTask.title}"` });
        },
        onError: (error) => {
          toast({ title: 'Error', description: error.message, variant: 'destructive' });
        },
      }
    );
  };

  const handleUpdateModule = (moduleId: string, data: { title?: string; description?: string }) => {
    updateModuleMutation.mutate(
      { id: moduleId, trainingId: id, data },
      {
        onError: (error) => {
          toast({ title: 'Error', description: error.message, variant: 'destructive' });
        },
      }
    );
  };

  const handleUpdateSticky = (stickyId: string, data: { title?: string; description?: string }) => {
    updateStickyMutation.mutate(
      { id: stickyId, data },
      {
        onError: (error) => {
          toast({ title: 'Error', description: error.message, variant: 'destructive' });
        },
      }
    );
  };

  const handleUpdateTask = (taskId: string, data: { title?: string; content?: Record<string, unknown> }) => {
    updateTaskMutation.mutate(
      { id: taskId, data },
      {
        onError: (error) => {
          toast({ title: 'Error', description: error.message, variant: 'destructive' });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-4 w-96 mb-8" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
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
    <div className="p-4 lg:p-8">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/trainings">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          {editingTitle ? (
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSaveTitle}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
              autoFocus
              className="text-2xl font-bold h-auto py-1"
            />
          ) : (
            <h1
              className="text-2xl font-bold cursor-pointer hover:text-primary"
              onClick={() => {
                setTitle(training.title);
                setEditingTitle(true);
              }}
            >
              {training.title}
            </h1>
          )}
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge status={training.status} />
            <span className="text-sm text-muted-foreground">
              Last updated {new Date(training.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/preview/${training.id}`}>
              <Eye className="mr-2 h-4 w-4" />
              Preview
            </Link>
          </Button>
          <Button onClick={handleSave} disabled={updateMutation.isPending}>
            <Save className="mr-2 h-4 w-4" />
            {updateMutation.isPending ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Description</CardTitle>
        </CardHeader>
        <CardContent>
          <AITextarea
            field="description"
            placeholder="Describe what this training covers..."
            value={description || training.description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={handleSaveDescription}
            onValueChange={(value) => {
              setDescription(value);
              updateMutation.mutate({ id, data: { description: value } });
            }}
            rows={3}
            context={{ title: training.title }}
          />
        </CardContent>
      </Card>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Modules</h2>
        <Button size="sm" onClick={handleAddModule} disabled={createModuleMutation.isPending}>
          <Plus className="mr-2 h-4 w-4" />
          {createModuleMutation.isPending ? 'Adding...' : 'Add Module'}
        </Button>
      </div>

      {training.modules?.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No modules yet</p>
            <Button onClick={handleAddModule} disabled={createModuleMutation.isPending}>
              <Plus className="mr-2 h-4 w-4" />
              {createModuleMutation.isPending ? 'Adding...' : 'Add First Module'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {training.modules?.map((module) => (
            <ModuleCard
              key={module.id}
              module={module}
              trainingId={id}
              isExpanded={expandedModules.has(module.id)}
              onToggle={() => toggleModule(module.id)}
              expandedStickies={expandedStickies}
              onToggleSticky={toggleSticky}
              onAddSticky={() => handleAddSticky(module.id, module.stickies?.length || 0)}
              isAddingStickyPending={createStickyMutation.isPending}
              onAddTask={handleAddTask}
              isAddingTaskPending={createTaskMutation.isPending}
              onDeleteModule={() => handleDeleteModule(module.id, module.title)}
              onUpdateModule={handleUpdateModule}
              onUpdateSticky={handleUpdateSticky}
              onUpdateTask={handleUpdateTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ModuleCard({
  module,
  trainingId,
  isExpanded,
  onToggle,
  expandedStickies,
  onToggleSticky,
  onAddSticky,
  isAddingStickyPending,
  onAddTask,
  isAddingTaskPending,
  onDeleteModule,
  onUpdateModule,
  onUpdateSticky,
  onUpdateTask,
}: {
  module: Module;
  trainingId: string;
  isExpanded: boolean;
  onToggle: () => void;
  expandedStickies: Set<string>;
  onToggleSticky: (id: string) => void;
  onAddSticky: () => void;
  isAddingStickyPending: boolean;
  onAddTask: (stickyId: string, taskCount: number) => void;
  isAddingTaskPending: boolean;
  onDeleteModule: () => void;
  onUpdateModule: (moduleId: string, data: { title?: string; description?: string }) => void;
  onUpdateSticky: (stickyId: string, data: { title?: string; description?: string }) => void;
  onUpdateTask: (taskId: string, data: { title?: string; content?: Record<string, unknown> }) => void;
}) {
  const [description, setDescription] = useState(module.description || '');
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    setDescription(module.description || '');
    setIsDirty(false);
  }, [module.description]);

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    setIsDirty(value !== (module.description || ''));
  };

  const handleSaveDescription = () => {
    if (isDirty) {
      onUpdateModule(module.id, { description });
      setIsDirty(false);
    }
  };

  return (
    <Card>
      <CardHeader
        className="cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-2">
          {isExpanded ? (
            <ChevronDown className="h-5 w-5 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          )}
          <div className="flex-1">
            <CardTitle className="text-base">{module.title}</CardTitle>
            <CardDescription className="text-sm">
              {module.stickies?.length || 0} stickies
            </CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); }}>
                <Pencil className="mr-2 h-4 w-4" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={(e) => { e.stopPropagation(); onDeleteModule(); }}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      {isExpanded && (
        <CardContent className="pt-0 space-y-4">
          <div className="ml-7 flex gap-2">
            <Input
              placeholder="Module description..."
              value={description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveDescription()}
              className="text-sm flex-1"
            />
            {isDirty && (
              <Button size="sm" onClick={handleSaveDescription}>
                <Save className="h-4 w-4" />
              </Button>
            )}
          </div>
          <div className="space-y-2 ml-7">
            {module.stickies?.map((sticky) => (
              <StickyCard
                key={sticky.id}
                sticky={sticky}
                isExpanded={expandedStickies.has(sticky.id)}
                onToggle={() => onToggleSticky(sticky.id)}
                onAddTask={() => onAddTask(sticky.id, sticky.tasks?.length || 0)}
                isAddingTaskPending={isAddingTaskPending}
                onUpdateSticky={onUpdateSticky}
                onUpdateTask={onUpdateTask}
              />
            ))}
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start"
              onClick={onAddSticky}
              disabled={isAddingStickyPending}
            >
              <Plus className="mr-2 h-4 w-4" />
              {isAddingStickyPending ? 'Adding...' : 'Add Sticky'}
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

function StickyCard({
  sticky,
  isExpanded,
  onToggle,
  onAddTask,
  isAddingTaskPending,
  onUpdateSticky,
  onUpdateTask,
}: {
  sticky: Sticky;
  isExpanded: boolean;
  onToggle: () => void;
  onAddTask: () => void;
  isAddingTaskPending: boolean;
  onUpdateSticky: (stickyId: string, data: { title?: string; description?: string }) => void;
  onUpdateTask: (taskId: string, data: { title?: string; content?: Record<string, unknown> }) => void;
}) {
  const [description, setDescription] = useState(sticky.description || '');
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    setDescription(sticky.description || '');
    setIsDirty(false);
  }, [sticky.description]);

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    setIsDirty(value !== (sticky.description || ''));
  };

  const handleSaveDescription = () => {
    if (isDirty) {
      onUpdateSticky(sticky.id, { description });
      setIsDirty(false);
    }
  };

  return (
    <div className="border rounded-lg">
      <div
        className="flex items-center gap-2 p-3 cursor-pointer hover:bg-muted/50"
        onClick={onToggle}
      >
        {isExpanded ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
        <div className="flex-1">
          <p className="font-medium text-sm">{sticky.title}</p>
          <p className="text-xs text-muted-foreground">
            {sticky.tasks?.length || 0} tasks
          </p>
        </div>
      </div>
      {isExpanded && (
        <div className="border-t p-3 space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="Sticky description..."
              value={description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveDescription()}
              className="text-sm flex-1"
            />
            {isDirty && (
              <Button size="sm" onClick={handleSaveDescription}>
                <Save className="h-4 w-4" />
              </Button>
            )}
          </div>
          <div className="space-y-2">
            {sticky.tasks?.map((task) => (
              <TaskCard key={task.id} task={task} onUpdateTask={onUpdateTask} />
            ))}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={onAddTask}
            disabled={isAddingTaskPending}
          >
            <Plus className="mr-2 h-4 w-4" />
            {isAddingTaskPending ? 'Adding...' : 'Add Task'}
          </Button>
        </div>
      )}
    </div>
  );
}

function TaskCard({
  task,
  onUpdateTask,
}: {
  task: Task;
  onUpdateTask: (taskId: string, data: { title?: string; content?: Record<string, unknown> }) => void;
}) {
  const typeColors = {
    video: 'bg-blue-100 text-blue-700',
    document: 'bg-green-100 text-green-700',
    assessment: 'bg-purple-100 text-purple-700',
  };

  const [isExpanded, setIsExpanded] = useState(false);
  const contentObj = typeof task.content === 'object' ? task.content as Record<string, unknown> : {};
  const [description, setDescription] = useState((contentObj.description as string) || '');
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    const content = typeof task.content === 'object' ? task.content as Record<string, unknown> : {};
    setDescription((content.description as string) || '');
    setIsDirty(false);
  }, [task.content]);

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    setIsDirty(value !== ((contentObj.description as string) || ''));
  };

  const handleSaveDescription = () => {
    if (isDirty) {
      onUpdateTask(task.id, { content: { ...contentObj, description } });
      setIsDirty(false);
    }
  };

  return (
    <div className="border rounded-md">
      <div
        className="flex items-center gap-3 p-2 cursor-pointer hover:bg-muted/50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? (
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-3 w-3 text-muted-foreground" />
        )}
        <span
          className={cn(
            'text-xs px-2 py-0.5 rounded-full font-medium capitalize',
            typeColors[task.type]
          )}
        >
          {task.type}
        </span>
        <span className="text-sm flex-1">{task.title}</span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => e.stopPropagation()}>
          <MoreVertical className="h-3 w-3" />
        </Button>
      </div>
      {isExpanded && (
        <div className="border-t p-2">
          <div className="flex gap-2">
            <Input
              placeholder="Task description..."
              value={description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveDescription()}
              className="text-sm flex-1"
            />
            {isDirty && (
              <Button size="sm" onClick={handleSaveDescription}>
                <Save className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
