import type {
  CleanDataOptions,
  CleanDataResult,
  CleanedCellValue,
  CleanedRow,
  FlattenedRow,
} from "@/types";

const ILLEGAL_CELL_CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasLeadingZero(value: string): boolean {
  const stripped = value.replace(/^[-+]/, "");
  return stripped.length > 1 && stripped.startsWith("0") && !stripped.startsWith("0.");
}

function toNumericIfAllowed(value: string, inferNumericTypes: boolean): CleanedCellValue {
  if (!inferNumericTypes) {
    return value;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return value;
  }

  const numericPattern = /^[-+]?\d+(\.\d+)?$/;
  if (!numericPattern.test(trimmed) || hasLeadingZero(trimmed)) {
    return value;
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return value;
  }

  return parsed;
}

function normalizeCellValue(value: unknown, inferNumericTypes: boolean): CleanedCellValue {
  if (value === null || typeof value === "undefined") {
    return "";
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return "";
    }
    return JSON.stringify(value).replace(ILLEGAL_CELL_CONTROL_CHARS, "");
  }

  if (isObject(value)) {
    if (Object.keys(value).length === 0) {
      return "";
    }
    return JSON.stringify(value).replace(ILLEGAL_CELL_CONTROL_CHARS, "");
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  const cleanedString = String(value).replace(ILLEGAL_CELL_CONTROL_CHARS, "");
  return toNumericIfAllowed(cleanedString, inferNumericTypes);
}

function renameDuplicateColumns(headers: string[]): string[] {
  const countByHeader = new Map<string, number>();

  return headers.map((header) => {
    const nextCount = (countByHeader.get(header) ?? 0) + 1;
    countByHeader.set(header, nextCount);

    if (nextCount === 1) {
      return header;
    }

    return `${header}__${nextCount}`;
  });
}

function alignRowsToHeaders(
  rows: FlattenedRow[],
  originalHeaders: string[],
  renamedHeaders: string[],
  inferNumericTypes: boolean,
): CleanedRow[] {
  return rows.map((row) => {
    const cleanRow: CleanedRow = {};

    for (let index = 0; index < originalHeaders.length; index += 1) {
      const originalHeader = originalHeaders[index];
      const renamedHeader = renamedHeaders[index];
      cleanRow[renamedHeader] = normalizeCellValue(row[originalHeader], inferNumericTypes);
    }

    return cleanRow;
  });
}

function deduplicateRows(rows: CleanedRow[], enabled: boolean): CleanedRow[] {
  if (!enabled) {
    return rows;
  }

  const seen = new Set<string>();
  const deduplicated: CleanedRow[] = [];

  for (const row of rows) {
    const key = JSON.stringify(row);
    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    deduplicated.push(row);
  }

  return deduplicated;
}

function isEmptyCellValue(value: CleanedCellValue | undefined): boolean {
  if (typeof value === "undefined") {
    return true;
  }

  if (typeof value === "string") {
    return value.trim().length === 0;
  }

  return false;
}

function removeColumnsWithOnlyEmptyValues(
  rows: CleanedRow[],
  headers: string[],
  enabled: boolean,
): CleanDataResult {
  if (!enabled) {
    return { headers, rows };
  }

  const headersToKeep = headers.filter((header) =>
    rows.some((row) => {
      const value = row[header];
      return !isEmptyCellValue(value);
    }),
  );

  const trimmedRows = rows.map((row) => {
    const nextRow: CleanedRow = {};
    for (const header of headersToKeep) {
      nextRow[header] = row[header];
    }
    return nextRow;
  });

  return {
    headers: headersToKeep,
    rows: trimmedRows,
  };
}

export function cleanData(
  rows: FlattenedRow[],
  headers: string[],
  options: CleanDataOptions,
): CleanDataResult {
  const renamedHeaders = renameDuplicateColumns(headers);
  const normalizedRows = alignRowsToHeaders(
    rows,
    headers,
    renamedHeaders,
    options.inferNumericTypes,
  );
  const deduplicatedRows = deduplicateRows(normalizedRows, options.removeDuplicateRows);
  const withoutEmptyColumns = removeColumnsWithOnlyEmptyValues(
    deduplicatedRows,
    renamedHeaders,
    options.removeEmptyColumns,
  );

  return withoutEmptyColumns;
}
