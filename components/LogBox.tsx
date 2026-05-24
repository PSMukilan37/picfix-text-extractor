'use client';

import { useEffect, useRef, useState } from 'react';
import { LogEntry } from '@/types';

interface LogBoxProps {
  entries: LogEntry[];
}

const typeConfig: Record<LogEntry['type'], string> = {
  info: 'text-blue-400',
  success: 'text-emerald-400',
  error: 'text-red-400',
  warning: 'text-amber-400',
};

const typePrefix: Record<LogEntry['type'], string> = {
  info: 'ℹ',
  success: '✓',
  error: '✗',
  warning: '⚠',
};

export default function LogBox({ entries }: LogBoxProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState(false);

  // Auto-scroll to bottom on new entries
  useEffect(() => {
    if (!collapsed && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [entries, collapsed]);

  if (entries.length === 0) return null;

  return (
    <div className="mt-5 rounded-xl border border-slate-700/60 overflow-hidden bg-slate-900/50 backdrop-blur-sm">
      {/* Header */}
      <button
        id="log-box-toggle"
        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-slate-800/50 transition-colors"
        onClick={() => setCollapsed((c) => !c)}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Processing Log
          </span>
          <span className="text-xs text-slate-600 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
            {entries.length}
          </span>
        </div>
        <svg
          className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${collapsed ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </button>

      {/* Log content */}
      {!collapsed && (
        <div className="max-h-44 overflow-y-auto px-4 pb-3 pt-1 font-mono text-xs space-y-1 scrollbar-thin">
          {entries.map((entry, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="text-slate-600 tabular-nums flex-shrink-0">{entry.time}</span>
              <span className={`flex-shrink-0 ${typeConfig[entry.type]}`}>
                {typePrefix[entry.type]}
              </span>
              <span className={`leading-relaxed break-all ${typeConfig[entry.type]}`}>
                {entry.message}
              </span>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}
