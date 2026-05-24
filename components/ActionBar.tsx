interface ActionBarProps {
  onExtract: () => void;
  onExport: () => void;
  onClear: () => void;
  extractDisabled: boolean;
  exportDisabled: boolean;
  clearDisabled: boolean;
}

export default function ActionBar({
  onExtract,
  onExport,
  onClear,
  extractDisabled,
  exportDisabled,
  clearDisabled,
}: ActionBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 mt-5">
      {/* Extract All — primary CTA */}
      <button
        id="btn-extract-all"
        onClick={onExtract}
        disabled={extractDisabled}
        className={`
          flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm
          transition-all duration-200
          ${extractDisabled
            ? 'bg-slate-700 text-slate-500 cursor-not-allowed opacity-60'
            : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-900/40 hover:shadow-violet-800/60 active:scale-[0.98]'
          }
        `}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Extract All
      </button>

      {/* Export Excel */}
      <button
        id="btn-export-excel"
        onClick={onExport}
        disabled={exportDisabled}
        className={`
          flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm
          transition-all duration-200
          ${exportDisabled
            ? 'bg-slate-700 text-slate-500 cursor-not-allowed opacity-60'
            : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-900/40 hover:shadow-emerald-800/60 active:scale-[0.98]'
          }
        `}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Export Excel
      </button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Clear All — destructive, smaller */}
      <button
        id="btn-clear-all"
        onClick={onClear}
        disabled={clearDisabled}
        className={`
          flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm
          transition-all duration-200
          ${clearDisabled
            ? 'text-slate-600 cursor-not-allowed opacity-60'
            : 'text-slate-400 hover:text-red-400 hover:bg-red-900/20 border border-transparent hover:border-red-800 active:scale-[0.98]'
          }
        `}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        Clear All
      </button>
    </div>
  );
}
