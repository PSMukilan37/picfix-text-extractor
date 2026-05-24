// Status of a file in the processing queue
export type FileStatus = 'pending' | 'processing' | 'done' | 'error';

// A file in the upload queue
export interface QueueFile {
  id: string;                       // Unique ID (Date.now() + random)
  file: File;                       // The actual browser File object
  status: FileStatus;
  previewUrl: string;               // Object URL for thumbnail
  result: ExtractedRow[] | null;    // Null until processing completes
  error: string | null;             // Error message if failed
}

// One row as returned from OCR parsing (before copy logic applied)
export interface RawOcrRow {
  folderName: string;               // Folder name WITHOUT the word "Copy"
  isCopy: boolean;                  // True if "Copy" label was present on this row
  completedImages: number;
  completedPerson: string;
}

// Final row ready for table display and Excel export
export interface ExtractedRow {
  date: string;                     // Parsed from filename e.g. "19 Apr 2026"
  noOfItems: number | '';           // Number only on first non-copy row of a file, else ''
  folderName: string;               // Empty string for copy rows
  completedImages: number;
  completedPerson: string;
  isCopy: boolean;                  // Used for UI styling only, not exported
}

// Log entry for the log box
export interface LogEntry {
  type: 'info' | 'success' | 'error' | 'warning';
  message: string;
  time: string;
}
