import { Badge } from '@/components/ui/badge';
import type { BookingStatus } from '@workspace/api-client-react';

interface StatusBadgeProps {
  status: BookingStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = {
    pending: { label: 'Pending', className: 'bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-500' },
    accepted: { label: 'Accepted', className: 'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-500' },
    completed: { label: 'Completed', className: 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-500' },
    rejected: { label: 'Rejected', className: 'bg-red-100 text-red-800 border-red-200 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-500' },
    cancelled: { label: 'Cancelled', className: 'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-100 dark:bg-slate-800/50 dark:text-slate-400' },
  };

  const style = config[status] || config.pending;

  return (
    <Badge variant="outline" className={`capitalize font-medium ${style.className} ${className || ''}`}>
      {style.label}
    </Badge>
  );
}
