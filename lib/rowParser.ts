import { RawOcrRow } from '@/types';

/**
 * Parses raw OCR text into an array of RawOcrRow objects.
 * Each line is expected to match: [FOLDER_NAME] [optional: Copy] [NUMBER] [PERSON_NAME]
 */
export function parseOcrText(rawText: string): RawOcrRow[] {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const rows: RawOcrRow[] = [];

  for (const line of lines) {
    const parsed = parseLine(line);
    if (parsed) rows.push(parsed);
  }

  return rows;
}

function parseLine(line: string): RawOcrRow | null {
  // Step 1: Detect and strip "Copy" label (standalone word, case-insensitive)
  const copyPattern = /\bCopy\b/i;
  const isCopy = copyPattern.test(line);
  const lineWithoutCopy = line.replace(/\s+Copy\b/i, '');

  // Step 2: Extract the number (completed images) and person name
  // Number appears near right side, person name is the last single word
  const numberPattern = /(\d+)\s+([A-Za-z][A-Za-z]+)\s*$/;
  const numMatch = lineWithoutCopy.match(numberPattern);
  if (!numMatch) return null;

  const completedImages = parseInt(numMatch[1], 10);
  const completedPerson = numMatch[2].trim();

  // Step 3: Everything before the matched portion is the folder name
  const matchStart = lineWithoutCopy.lastIndexOf(numMatch[0]);
  const folderName = lineWithoutCopy.slice(0, matchStart).trim();

  // Step 4: Validate — folder name must be non-empty
  if (!folderName) return null;

  return { folderName, isCopy, completedImages, completedPerson };
}
