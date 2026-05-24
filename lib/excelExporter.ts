import { ExtractedRow } from '@/types';
import * as XLSX from 'xlsx';

/**
 * Exports the extracted rows to an Excel file and triggers a browser download.
 */
export function exportToExcel(rows: ExtractedRow[]): void {
  // Build 2D array: header row + data rows
  const data = [
    ['Date', 'No of Items', 'Folder Name', 'Completed Images', 'Completed Person'],
    ...rows.map((row) => [
      row.date,
      row.noOfItems === '' ? '' : row.noOfItems,
      row.folderName,
      row.completedImages,
      row.completedPerson,
    ]),
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);

  // Set column widths for readability
  ws['!cols'] = [
    { wch: 14 }, // Date
    { wch: 12 }, // No of Items
    { wch: 55 }, // Folder Name (longest column)
    { wch: 18 }, // Completed Images
    { wch: 20 }, // Completed Person
  ];

  // Style the header row bold
  const headerRange = XLSX.utils.decode_range(ws['!ref'] || 'A1:E1');
  for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
    const cellRef = XLSX.utils.encode_cell({ r: 0, c: col });
    if (ws[cellRef]) {
      ws[cellRef].s = { font: { bold: true } };
    }
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Extracted Data');

  // Generate filename with today's date
  const now = new Date();
  const label = `${now.getDate()}_${now.toLocaleString('en', { month: 'short' })}_${now.getFullYear()}`;
  XLSX.writeFile(wb, `PicFix_Extraction_${label}.xlsx`);
}
