'use client';

import { useState, useCallback } from 'react';
import DropZone from '@/components/DropZone';
import FileQueue from '@/components/FileQueue';
import ActionBar from '@/components/ActionBar';
import ProgressBar from '@/components/ProgressBar';
import LogBox from '@/components/LogBox';
import ResultsTable from '@/components/ResultsTable';
import { QueueFile, ExtractedRow, LogEntry, FileStatus } from '@/types';
import { parseDateFromFilename } from '@/lib/dateParser';
import { extractTextFromImage } from '@/lib/ocrProcessor';
import { parseOcrText } from '@/lib/rowParser';
import { buildRowsWithCopyLogic } from '@/lib/copyLogic';
import { exportToExcel } from '@/lib/excelExporter';

export default function HomePage() {
  const [queue, setQueue] = useState<QueueFile[]>([]);
  const [allRows, setAllRows] = useState<ExtractedRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ percent: 0, label: '' });
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // ─── Derived state ────────────────────────────────────────────────────────
  const hasPending = queue.some((f) => f.status === 'pending');
  const hasResults = allRows.length > 0;
  const extractDisabled = !hasPending || isProcessing;
  const exportDisabled = !hasResults;
  const clearDisabled = queue.length === 0 || isProcessing;

  // ─── Helpers ──────────────────────────────────────────────────────────────
  const addLog = useCallback(
    (type: LogEntry['type'], message: string) => {
      setLogs((prev) => [
        ...prev,
        { type, message, time: new Date().toLocaleTimeString() },
      ]);
    },
    []
  );

  const updateFileStatus = useCallback(
    (id: string, status: FileStatus, result?: ExtractedRow[], error?: string) => {
      setQueue((prev) =>
        prev.map((f) =>
          f.id === id
            ? { ...f, status, result: result ?? f.result, error: error ?? f.error }
            : f
        )
      );
    },
    []
  );

  // ─── File upload ──────────────────────────────────────────────────────────
  const handleFilesAdded = useCallback(
    (files: File[]) => {
      setQueue((prev) => {
        const existingNames = new Set(prev.map((f) => f.file.name));
        const newItems: QueueFile[] = files
          .filter((f) => !existingNames.has(f.name))
          .map((f) => ({
            id: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
            file: f,
            status: 'pending',
            previewUrl: URL.createObjectURL(f),
            result: null,
            error: null,
          }));
        if (newItems.length < files.length) {
          addLog('warning', `${files.length - newItems.length} duplicate file(s) skipped.`);
        }
        return [...prev, ...newItems];
      });
    },
    [addLog]
  );

  const handleRemove = useCallback((id: string) => {
    setQueue((prev) => {
      const item = prev.find((f) => f.id === id);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  // ─── Extract All ──────────────────────────────────────────────────────────
  const handleExtract = useCallback(async () => {
    const pendingFiles = queue.filter((f) => f.status === 'pending');
    if (pendingFiles.length === 0) return;

    setIsProcessing(true);
    addLog('info', `Starting extraction for ${pendingFiles.length} file(s)…`);

    // Sort pending files by parsed date ascending (oldest first)
    const sortedFiles = [...pendingFiles].sort((a, b) => {
      const da = new Date(parseDateFromFilename(a.file.name));
      const db = new Date(parseDateFromFilename(b.file.name));
      const ta = isNaN(da.getTime()) ? 0 : da.getTime();
      const tb = isNaN(db.getTime()) ? 0 : db.getTime();
      return ta - tb;
    });

    let newRows: ExtractedRow[] = [];
    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < sortedFiles.length; i++) {
      const item = sortedFiles[i];
      const pct = Math.round(((i) / sortedFiles.length) * 100);
      setProgress({
        percent: pct,
        label: `Processing ${i + 1} of ${sortedFiles.length}: ${item.file.name}`,
      });
      updateFileStatus(item.id, 'processing');

      try {
        addLog('info', `OCR: ${item.file.name}`);
        const rawText = await extractTextFromImage(item.file);
        const rawRows = parseOcrText(rawText);
        const date = parseDateFromFilename(item.file.name);

        if (rawRows.length === 0) {
          addLog('warning', `No rows detected in "${item.file.name}" — check image quality.`);
        }

        const fileRows = buildRowsWithCopyLogic(rawRows, date);
        newRows = [...newRows, ...fileRows];
        updateFileStatus(item.id, 'done', fileRows);
        addLog('success', `"${item.file.name}" → ${fileRows.length} row(s) extracted.`);
        successCount++;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        updateFileStatus(item.id, 'error', undefined, msg);
        addLog('error', `"${item.file.name}" failed: ${msg}`);
        errorCount++;
      }
    }

    setAllRows((prev) => [...prev, ...newRows]);
    setProgress({ percent: 100, label: 'Done' });
    setIsProcessing(false);
    addLog(
      errorCount > 0 ? 'warning' : 'success',
      `Extraction complete. ${successCount} succeeded, ${errorCount} failed. ${newRows.length} total rows.`
    );
  }, [queue, addLog, updateFileStatus]);

  // ─── Export ───────────────────────────────────────────────────────────────
  const handleExport = useCallback(() => {
    if (allRows.length === 0) return;
    try {
      exportToExcel(allRows);
      addLog('success', `Excel exported — ${allRows.length} row(s).`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      addLog('error', `Export failed: ${msg}`);
    }
  }, [allRows, addLog]);

  // ─── Clear ────────────────────────────────────────────────────────────────
  const handleClear = useCallback(() => {
    queue.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    setQueue([]);
    setAllRows([]);
    setLogs([]);
    setProgress({ percent: 0, label: '' });
  }, [queue]);

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <main className="min-h-screen bg-[#0d0f14] text-slate-200">
      {/* Background grid/glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-violet-900/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[300px] bg-indigo-900/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-10">
        {/* ── Header ── */}
        <header className="flex items-center gap-4 mb-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-900/50">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-violet-300 to-indigo-300 bg-clip-text text-transparent">
              PicFix
            </h1>
            <p className="text-sm text-slate-500">Screenshot Text Extractor — 100% local, zero internet</p>
          </div>
          {/* Status pill */}
          <div className="ml-auto flex items-center gap-2 text-xs text-emerald-400 bg-emerald-900/20 border border-emerald-800/40 px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Offline Ready
          </div>
        </header>

        {/* ── Upload Card ── */}
        <section className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
          <DropZone onFilesAdded={handleFilesAdded} disabled={isProcessing} />
          <FileQueue queue={queue} onRemove={handleRemove} />
          <ActionBar
            onExtract={handleExtract}
            onExport={handleExport}
            onClear={handleClear}
            extractDisabled={extractDisabled}
            exportDisabled={exportDisabled}
            clearDisabled={clearDisabled}
          />
          <ProgressBar
            percent={progress.percent}
            label={progress.label}
            visible={isProcessing}
          />
          <LogBox entries={logs} />
        </section>

        {/* ── Results ── */}
        {hasResults && (
          <section className="mt-6 bg-slate-800/30 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
            <ResultsTable rows={allRows} />
          </section>
        )}

        {/* ── Footer ── */}
        <footer className="mt-10 text-center text-xs text-slate-600">
          PicFix v1.0 &mdash; All processing is done locally in your browser. No data is ever uploaded.
        </footer>
      </div>
    </main>
  );
}
