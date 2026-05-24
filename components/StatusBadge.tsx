import { FileStatus } from '@/types';

interface StatusBadgeProps {
  status: FileStatus;
}

const config: Record<FileStatus, { label: string; classes: string }> = {
  pending: {
    label: 'Pending',
    classes: 'bg-slate-700 text-slate-300 border border-slate-600',
  },
  processing: {
    label: 'Processing',
    classes: 'bg-indigo-900/60 text-indigo-300 border border-indigo-700 animate-pulse',
  },
  done: {
    label: 'Done',
    classes: 'bg-emerald-900/60 text-emerald-300 border border-emerald-700',
  },
  error: {
    label: 'Error',
    classes: 'bg-red-900/60 text-red-300 border border-red-700',
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const { label, classes } = config[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${classes}`}
    >
      {status === 'processing' && (
        <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-indigo-400 animate-ping inline-block" />
      )}
      {label}
    </span>
  );
}
