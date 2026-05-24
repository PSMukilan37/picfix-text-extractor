import { QueueFile } from '@/types';
import StatusBadge from './StatusBadge';
import Image from 'next/image';

interface FileQueueItemProps {
  item: QueueFile;
  onRemove: () => void;
}

export default function FileQueueItem({ item, onRemove }: FileQueueItemProps) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 hover:border-slate-600 transition-all duration-200 group">
      {/* Thumbnail */}
      <div className="flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden bg-slate-700 border border-slate-600">
        <Image
          src={item.previewUrl}
          alt={item.file.name}
          width={48}
          height={48}
          className="w-full h-full object-cover"
          unoptimized
        />
      </div>

      {/* File info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-200 truncate" title={item.file.name}>
          {item.file.name}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <StatusBadge status={item.status} />
          {item.error && (
            <span className="text-xs text-red-400 truncate" title={item.error}>
              {item.error}
            </span>
          )}
        </div>
      </div>

      {/* Remove button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-red-900/20 transition-all duration-200 opacity-0 group-hover:opacity-100"
        title="Remove file"
        aria-label={`Remove ${item.file.name}`}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
