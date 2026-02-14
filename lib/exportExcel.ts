import { saveAs } from "file-saver";
import * as XLSX from "xlsx";
import type { CleanedRow } from "@/types";

function sanitizeBaseFileName(baseName: string): string {
  const sanitized = baseName.trim().replace(/\.[^.]+$/, "");
  return sanitized || "xml_file";
}

export function exportExcel(headers: string[], rows: CleanedRow[], originalFileName: string): void {
  const matrix: Array<Array<string | number | boolean>> = [headers];

  for (const row of rows) {
    matrix.push(headers.map((header) => row[header] ?? ""));
  }

  const worksheet = XLSX.utils.aoa_to_sheet(matrix);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  const workbookArray = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([workbookArray], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(blob, `${sanitizeBaseFileName(originalFileName)}_converted.xlsx`);
}
