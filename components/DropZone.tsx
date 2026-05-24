'use client';

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

interface DropZoneProps {
  onFilesAdded: (files: File[]) => void;
  disabled?: boolean;
}

export default function DropZone({ onFilesAdded, disabled }: DropZoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (!disabled) onFilesAdded(acceptedFiles);
    },
    [onFilesAdded, disabled]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: true,
    disabled,
  });

  return (
    <div
      {...getRootProps()}
      className={`
        relative group flex flex-col items-center justify-center
        border-2 border-dashed rounded-2xl p-10 cursor-pointer
        transition-all duration-300 select-none
        ${isDragActive
          ? 'border-violet-400 bg-violet-900/20 scale-[1.01]'
          : 'border-slate-600 hover:border-violet-500 bg-slate-800/40 hover:bg-violet-900/10'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <input {...getInputProps()} />

      {/* Glow ring on drag */}
      {isDragActive && (
        <div className="absolute inset-0 rounded-2xl ring-2 ring-violet-500/40 ring-offset-2 ring-offset-slate-900 pointer-events-none" />
      )}

      {/* Icon */}
      <div className={`
        mb-4 w-16 h-16 rounded-full flex items-center justify-center
        transition-all duration-300
        ${isDragActive ? 'bg-violet-500/30 scale-110' : 'bg-slate-700/60 group-hover:bg-violet-800/30'}
      `}>
        <svg
          className={`w-8 h-8 transition-colors duration-300 ${isDragActive ? 'text-violet-300' : 'text-slate-400 group-hover:text-violet-400'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      </div>

      {/* Text */}
      {isDragActive ? (
        <p className="text-violet-300 font-semibold text-lg">Drop screenshots here!</p>
      ) : (
        <>
          <p className="text-slate-200 font-semibold text-lg mb-1">
            Drag &amp; drop screenshots here
          </p>
          <p className="text-slate-500 text-sm">
            or{' '}
            <span className="text-violet-400 underline underline-offset-2">
              click to browse
            </span>{' '}
            &mdash; accepts any image format
          </p>
        </>
      )}
    </div>
  );
}
