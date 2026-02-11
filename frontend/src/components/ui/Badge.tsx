import { cn } from '../../lib/utils';
import { STATUS_LABELS, STATUS_COLORS } from '../../lib/services';

interface BadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border',
        STATUS_COLORS[status] || 'bg-gray-800 text-gray-400 border-gray-700',
        className
      )}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}

interface ServiceBadgeProps {
  label: string;
  className?: string;
}

export function ServiceBadge({ label, className }: ServiceBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-800 text-gray-300 border border-gray-700',
        className
      )}
    >
      {label}
    </span>
  );
}
