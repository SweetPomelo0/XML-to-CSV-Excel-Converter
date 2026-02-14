"use client";

import type { CleanedRow } from "@/types";

type PreviewTableProps = {
  headers: string[];
  rows: CleanedRow[];
  fillHeight?: boolean;
  contextSummary?: string | null;
};

export function PreviewTable({
  headers,
  rows,
  fillHeight = false,
  contextSummary = null,
}: PreviewTableProps) {
  const previewRows = rows.slice(0, 50);

  return (
    <section
      className={`rounded-xl border border-[#dbe2ea] bg-white p-3 shadow-[0_8px_24px_-20px_rgba(15,23,42,0.35)] sm:p-3.5 ${
        fillHeight ? "flex h-full flex-col" : ""
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">Preview Table</h2>
        <p className="rounded-full border border-[#dbe2ea] bg-[#f8fafc] px-2 py-0.5 text-xs font-semibold text-slate-600 sm:text-sm">
          Showing {previewRows.length} of {rows.length} rows
        </p>
      </div>
      {contextSummary ? <p className="mt-1 text-xs text-[#0b5cab]">{contextSummary}</p> : null}

      {headers.length === 0 ? (
        <p
          className={`mt-2 rounded-md border border-[#dbe2ea] bg-[#f8fafc] p-2.5 text-sm text-slate-600 ${
            fillHeight ? "flex flex-1 items-center justify-center text-center" : ""
          }`}
        >
          Upload a valid XML file to see parsed data.
        </p>
      ) : (
        <div
          className={`mt-2 overflow-auto rounded-md border border-[#dbe2ea] ${
            fillHeight ? "min-h-[220px] flex-1" : "max-h-[560px]"
          }`}
        >
          <table className="min-w-full border-collapse text-left text-[10px] leading-3.5">
            <thead className="sticky top-0 z-10 bg-[#edf3fa]">
              <tr>
                {headers.map((header) => (
                  <th
                    key={header}
                    className="whitespace-nowrap border-b border-[#d2deea] px-1.5 py-0.5 font-semibold text-slate-700"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {previewRows.map((row, rowIndex) => (
                <tr key={`row-${rowIndex}`} className="odd:bg-white even:bg-[#f8fbff]">
                  {headers.map((header) => {
                    const cellValue = String(row[header] ?? "");
                    return (
                      <td
                        key={`${rowIndex}-${header}`}
                        title={cellValue}
                        className="max-w-[240px] overflow-hidden text-ellipsis whitespace-nowrap border-b border-[#e7edf5] px-1.5 py-px align-top text-slate-700"
                      >
                        {cellValue}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
