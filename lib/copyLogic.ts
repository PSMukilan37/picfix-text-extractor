import { ExtractedRow, RawOcrRow } from '@/types';

/**
 * Takes the raw parsed rows for a single file, applies copy-row logic,
 * and returns the final ExtractedRow array for that file's date.
 *
 * Rules:
 * - noOfItems is set only on the FIRST non-copy row (= total non-copy row count)
 * - Copy rows get blank folderName and blank noOfItems
 * - Each copy row is interleaved immediately after its matching parent folder
 * - Unmatched copy rows are appended at the end
 */
export function buildRowsWithCopyLogic(
  rawRows: RawOcrRow[],
  date: string
): ExtractedRow[] {
  const nonCopyRows = rawRows.filter((r) => !r.isCopy);
  const copyRows = rawRows.filter((r) => r.isCopy);

  const outputRows: ExtractedRow[] = [];
  let isFirstRow = true;

  for (const row of nonCopyRows) {
    // Add the main folder row
    outputRows.push({
      date,
      noOfItems: isFirstRow ? nonCopyRows.length : '',
      folderName: row.folderName,
      completedImages: row.completedImages,
      completedPerson: row.completedPerson,
      isCopy: false,
    });
    isFirstRow = false;

    // Immediately after: add all copy rows with the same folder name
    const matchingCopies = copyRows.filter(
      (cr) => cr.folderName === row.folderName
    );
    for (const cr of matchingCopies) {
      outputRows.push({
        date,
        noOfItems: '',
        folderName: '',         // Always empty for copy rows
        completedImages: cr.completedImages,
        completedPerson: cr.completedPerson,
        isCopy: true,
      });
    }
  }

  // Safety net: copy rows with no matching non-copy parent (edge case)
  const matchedNames = new Set(nonCopyRows.map((r) => r.folderName));
  const unmatchedCopies = copyRows.filter(
    (cr) => !matchedNames.has(cr.folderName)
  );
  for (const cr of unmatchedCopies) {
    outputRows.push({
      date,
      noOfItems: '',
      folderName: '',
      completedImages: cr.completedImages,
      completedPerson: cr.completedPerson,
      isCopy: true,
    });
  }

  return outputRows;
}
