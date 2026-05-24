/**
 * Parses a date string from a screenshot filename.
 * Tries multiple common patterns before falling back to the raw base name.
 */
export function parseDateFromFilename(filename: string): string {
  // Remove file extension
  const base = filename.replace(/\.[^.]+$/, '');

  // Pattern 1: "19_Apr_2026" or "19-Apr-2026" or "19 Apr 2026"
  const p1 = base.match(/(\d{1,2})[_\-\s]([A-Za-z]{3,9})[_\-\s](\d{4})/);
  if (p1) return `${parseInt(p1[1])} ${capitalize(p1[2])} ${p1[3]}`;

  // Pattern 2: "2026-04-19" (ISO format)
  const p2 = base.match(/(\d{4})[_\-](\d{2})[_\-](\d{2})/);
  if (p2) {
    const d = new Date(+p2[1], +p2[2] - 1, +p2[3]);
    return `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`;
  }

  // Pattern 3: "19-04-2026" (DD-MM-YYYY)
  const p3 = base.match(/(\d{2})[_\-](\d{2})[_\-](\d{4})/);
  if (p3) {
    const d = new Date(+p3[3], +p3[2] - 1, +p3[1]);
    return `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`;
  }

  // Fallback: use the raw base filename
  return base;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}
