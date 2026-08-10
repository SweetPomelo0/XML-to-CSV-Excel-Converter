"use client";

import { useEffect, useMemo, useState } from "react";
import { ExportButtons } from "@/components/ExportButtons";
import { FileUploader } from "@/components/FileUploader";
import { OptionsPanel } from "@/components/OptionsPanel";
import { PreviewTable } from "@/components/PreviewTable";
import { cleanData } from "@/lib/cleanData";
import { exportCsv } from "@/lib/exportCsv";
import { exportExcel } from "@/lib/exportExcel";
import { flattenXml } from "@/lib/flattenXml";
import { formatFileSize, parseXml } from "@/lib/parseXml";
import { DEFAULT_MAX_FILE_SIZE_BYTES, type UploadedFileMeta } from "@/types";

const ONLY_XML_ERROR = "Only .xml files are supported.";
const GITHUB_REPOSITORY_URL = "https://github.com/HeyClioo/xml-to-csv";

function buildParseErrorMessage(message: string, line?: number, column?: number): string {
  if (typeof line === "number" && typeof column === "number") {
    return `${message} (line ${line}, column ${column})`;
  }

  return message;
}

export default function HomePage() {
  const [fileMeta, setFileMeta] = useState<UploadedFileMeta | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [fileBuffer, setFileBuffer] = useState<ArrayBuffer | null>(null);
  const [pendingBuffer, setPendingBuffer] = useState<ArrayBuffer | null>(null);
  const [uiError, setUiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [inferNumericTypes, setInferNumericTypes] = useState(false);
  const [removeDuplicateRows, setRemoveDuplicateRows] = useState(false);
  const [removeEmptyColumns, setRemoveEmptyColumns] = useState(false);

  useEffect(() => {
    if (!pendingBuffer) {
      return;
    }

    const timer = window.setTimeout(() => {
      setFileBuffer(pendingBuffer);
      setPendingBuffer(null);
      setIsLoading(false);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [pendingBuffer]);

  const parseResult = useMemo(() => {
    if (!fileBuffer) {
      return null;
    }

    return parseXml(fileBuffer);
  }, [fileBuffer]);

  const transformedData = useMemo(() => {
    if (!parseResult || !parseResult.success) {
      return null;
    }

    const flattened = flattenXml(parseResult.data.parsedDocument, parseResult.data.rootName);
    const cleaned = cleanData(flattened.rows, flattened.headers, {
      inferNumericTypes,
      removeDuplicateRows,
      removeEmptyColumns,
    });

    return {
      headers: cleaned.headers,
      rows: cleaned.rows,
      encoding: parseResult.data.encoding,
      rootName: parseResult.data.rootName,
      recordNodeName: flattened.recordNodeName,
    };
  }, [inferNumericTypes, parseResult, removeDuplicateRows, removeEmptyColumns]);

  const parseError =
    parseResult && !parseResult.success
      ? buildParseErrorMessage(
          parseResult.error.message,
          parseResult.error.line,
          parseResult.error.column,
        )
      : null;

  const errorMessage = uiError ?? parseError;

  function clearCurrentFile(): void {
    setFileMeta(null);
    setFileName("");
    setFileBuffer(null);
    setPendingBuffer(null);
    setUiError(null);
    setIsLoading(false);
  }

  async function handleFileSelected(file: File): Promise<void> {
    setUiError(null);
    setFileBuffer(null);
    setPendingBuffer(null);

    const fileNameLower = file.name.toLowerCase();
    if (!fileNameLower.endsWith(".xml")) {
      setFileMeta(null);
      setFileName("");
      setUiError(ONLY_XML_ERROR);
      setIsLoading(false);
      return;
    }

    if (file.size > DEFAULT_MAX_FILE_SIZE_BYTES) {
      setFileMeta(null);
      setFileName("");
      setUiError(
        `File is too large. Maximum allowed size is ${formatFileSize(DEFAULT_MAX_FILE_SIZE_BYTES)}.`,
      );
      setIsLoading(false);
      return;
    }

    setFileMeta({
      name: file.name,
      sizeBytes: file.size,
      sizeLabel: formatFileSize(file.size),
    });
    setFileName(file.name);
    setIsLoading(true);

    try {
      const nextBuffer = await file.arrayBuffer();
      setPendingBuffer(nextBuffer);
    } catch {
      setUiError("Failed to read the selected file.");
      setIsLoading(false);
    }
  }

  const exportDisabled =
    !transformedData || transformedData.headers.length === 0 || transformedData.rows.length === 0;

  return (
    <div className="min-h-screen px-3 py-5 sm:px-4 sm:py-6">
      <main className="mx-auto flex w-full max-w-[960px] flex-col gap-3">
        <header className="relative text-center">
          <a
            href={GITHUB_REPOSITORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute right-0 top-0 rounded-md bg-[#0b5cab] px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-[#094b8a]"
          >
            GitHub
          </a>
          <p className="mx-auto mb-2 inline-flex rounded-full border border-[#c9d8ea] bg-[#f2f7fe] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0b5cab]">
            Browser-Only Tool
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            XML to CSV <span className="text-[#0b5cab]">/ Excel</span> Converter
          </h1>
          <p className="mt-1 text-sm text-slate-600 sm:text-[15px]">
            100% client-side conversion. Your XML file stays in your browser.
          </p>
        </header>

        <div className="grid gap-3 lg:grid-cols-12 lg:items-stretch">
          <aside className="flex flex-col gap-3 lg:col-span-4">
            <FileUploader
              fileMeta={fileMeta}
              errorMessage={errorMessage}
              isLoading={isLoading}
              onFileSelected={handleFileSelected}
              onClearFile={clearCurrentFile}
            />

            <OptionsPanel
              inferNumericTypes={inferNumericTypes}
              removeDuplicateRows={removeDuplicateRows}
              removeEmptyColumns={removeEmptyColumns}
              disabled={!parseResult || !parseResult.success}
              onInferNumericTypesChange={setInferNumericTypes}
              onRemoveDuplicateRowsChange={setRemoveDuplicateRows}
              onRemoveEmptyColumnsChange={setRemoveEmptyColumns}
            />

            <ExportButtons
              disabled={exportDisabled}
              onExportCsv={() => {
                if (transformedData) {
                  exportCsv(transformedData.headers, transformedData.rows, fileName);
                }
              }}
              onExportExcel={() => {
                if (transformedData) {
                  exportExcel(transformedData.headers, transformedData.rows, fileName);
                }
              }}
            />
          </aside>

          <section className="lg:col-span-8 lg:flex lg:min-h-0">
            <div className="w-full lg:flex-1">
              <PreviewTable
                headers={transformedData?.headers ?? []}
                rows={transformedData?.rows ?? []}
                fillHeight
                contextSummary={
                  transformedData
                    ? `Root: ${transformedData.rootName} | Record: ${
                        transformedData.recordNodeName ?? "root direct children"
                      } | Encoding: ${transformedData.encoding}`
                    : null
                }
              />
            </div>
          </section>
        </div>

        <footer className="pb-1 pt-1 text-center text-xs text-slate-500">
          Built for Vercel deployment. Supports UTF-8/UTF-16 XML conversion to CSV and Excel.
          {" | "}
          <a
            href={GITHUB_REPOSITORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#0b5cab] underline underline-offset-2 hover:text-[#094b8a]"
          >
            github.com/HeyClioo/xml-to-csv
          </a>
        </footer>
      </main>
    </div>
  );
}
