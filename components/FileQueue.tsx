import { QueueFile } from '@/types';
import FileQueueItem from './FileQueueItem';

interface FileQueueProps {
  queue: QueueFile[];
  onRemove: (id: string) => void;
}

export default function FileQueue({ queue, onRemove }: FileQueueProps) {
  if (queue.length === 0) return null;

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Upload Queue
        </h3>
        <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
          {queue.length} file{queue.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin">
        {queue.map((item) => (
          <FileQueueItem
            key={item.id}
            item={item}
            onRemove={() => onRemove(item.id)}
          />
        ))}
      </div>
    </div>
  );
}
