import { saveAs } from "file-saver";
import type { CleanedRow } from "@/types";

function escapeCsvCell(value: string | number | boolean): string {
  const raw = String(value);
  const escaped = raw.replaceAll('"', '""');

  if (/[",\n\r]/.test(raw)) {
    return `"${escaped}"`;
  }

  return escaped;
}

function sanitizeBaseFileName(baseName: string): string {
  const sanitized = baseName.trim().replace(/\.[^.]+$/, "");
  return sanitized || "xml_file";
}

export function exportCsv(headers: string[], rows: CleanedRow[], originalFileName: string): void {
  const csvLines: string[] = [];
  csvLines.push(headers.map(escapeCsvCell).join(","));

  for (const row of rows) {
    const line = headers.map((header) => escapeCsvCell(row[header] ?? "")).join(",");
    csvLines.push(line);
  }

  const csvBody = csvLines.join("\r\n");
  const blob = new Blob([`\uFEFF${csvBody}`], {
    type: "text/csv;charset=utf-8;",
  });

  saveAs(blob, `${sanitizeBaseFileName(originalFileName)}_converted.csv`);
}
