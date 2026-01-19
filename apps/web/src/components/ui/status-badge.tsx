import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type Status = 'draft' | 'in_review' | 'approved' | 'published' | 'archived';

const statusConfig: Record<
  Status,
  { label: string; className: string }
> = {
  draft: {
    label: 'Draft',
    className: 'bg-gray-100 text-gray-700 hover:bg-gray-100',
  },
  in_review: {
    label: 'In Review',
    className: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100',
  },
  approved: {
    label: 'Approved',
    className: 'bg-blue-100 text-blue-700 hover:bg-blue-100',
  },
  published: {
    label: 'Published',
    className: 'bg-green-100 text-green-700 hover:bg-green-100',
  },
  archived: {
    label: 'Archived',
    className: 'bg-slate-100 text-slate-700 hover:bg-slate-100',
  },
};

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge variant="secondary" className={cn(config.className, className)}>
      {config.label}
    </Badge>
  );
}
