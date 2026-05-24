import { ExtractedRow } from '@/types';

interface ResultsTableProps {
  rows: ExtractedRow[];
}

export default function ResultsTable({ rows }: ResultsTableProps) {
  if (rows.length === 0) return null;

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Extraction Preview
        </h3>
        <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
          {rows.length} row{rows.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-700/60 bg-slate-900/40 backdrop-blur-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700/60">
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                Date
              </th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                No of Items
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Folder Name
              </th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                Completed Images
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                Completed Person
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {rows.map((row, i) => (
              <tr
                key={i}
                className={`
                  transition-colors
                  ${row.isCopy
                    ? 'text-slate-500 italic bg-slate-900/20 hover:bg-slate-800/20'
                    : 'text-slate-200 hover:bg-slate-800/30'
                  }
                `}
              >
                {/* Date */}
                <td className="px-4 py-2.5 whitespace-nowrap font-medium">
                  {row.date}
                </td>

                {/* No of Items */}
                <td className="px-4 py-2.5 text-center font-semibold text-violet-400">
                  {row.noOfItems !== '' ? row.noOfItems : ''}
                </td>

                {/* Folder Name */}
                <td className="px-4 py-2.5 max-w-xs">
                  {row.folderName ? (
                    <span className="break-words">{row.folderName}</span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <span className="text-slate-600">—</span>
                      {row.isCopy && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-amber-900/30 text-amber-400 border border-amber-800/40 not-italic">
                          copy
                        </span>
                      )}
                    </span>
                  )}
                </td>

                {/* Completed Images */}
                <td className="px-4 py-2.5 text-center font-medium">
                  {row.completedImages}
                </td>

                {/* Completed Person */}
                <td className="px-4 py-2.5 font-medium">
                  {row.completedPerson}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
