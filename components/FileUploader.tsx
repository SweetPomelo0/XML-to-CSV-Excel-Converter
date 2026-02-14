"use client";

import { useState } from "react";
import { DEFAULT_MAX_FILE_SIZE_BYTES, type UploadedFileMeta } from "@/types";

type FileUploaderProps = {
  fileMeta: UploadedFileMeta | null;
  errorMessage: string | null;
  isLoading: boolean;
  maxFileSizeBytes?: number;
  onFileSelected: (file: File) => void;
  onClearFile: () => void;
};

export function FileUploader({
  fileMeta,
  errorMessage,
  isLoading,
  maxFileSizeBytes = DEFAULT_MAX_FILE_SIZE_BYTES,
  onFileSelected,
  onClearFile,
}: FileUploaderProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  function pickSingleFile(fileList: FileList | null): void {
    const file = fileList?.[0];
    if (file) {
      onFileSelected(file);
    }
  }

  return (
    <section className="rounded-xl border border-[#dbe2ea] bg-white p-3 shadow-[0_8px_24px_-20px_rgba(15,23,42,0.35)] sm:p-3.5">
      <h2 className="text-base font-semibold text-slate-900">File Upload</h2>
      <p className="mt-1 text-sm text-slate-600">
        Upload one <code>.xml</code> file (max {(maxFileSizeBytes / (1024 * 1024)).toFixed(0)} MB).
      </p>

      {fileMeta ? (
        <div className="mt-2 rounded-md border border-[#d7e4f2] bg-[#eff6ff] p-2.5 text-sm text-slate-700">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-medium text-slate-900">Current file</p>
              <p className="truncate">{fileMeta.name}</p>
              <p className="text-xs text-slate-500">{fileMeta.sizeLabel}</p>
            </div>
            <button
              type="button"
              onClick={onClearFile}
              className="rounded border border-[#b9cbe0] bg-white px-2 py-1 text-xs font-semibold text-slate-700 transition hover:bg-[#eaf2fb]"
              aria-label="Remove current file"
              title="Remove current file"
              disabled={isLoading}
            >
              x
            </button>
          </div>
        </div>
      ) : (
        <label
          className={`relative mt-2 flex min-h-[132px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed px-4 py-5 text-center transition ${
            isDragActive
              ? "border-[#0b5cab] bg-[#eaf3fd] text-slate-900"
              : "border-[#80add7] bg-[#f4f9ff] text-slate-800 hover:border-[#0b5cab] hover:bg-[#eaf3fd]"
          }`}
          onDragOver={(event) => {
            event.preventDefault();
            if (!isLoading) {
              setIsDragActive(true);
            }
          }}
          onDragEnter={(event) => {
            event.preventDefault();
            if (!isLoading) {
              setIsDragActive(true);
            }
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setIsDragActive(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragActive(false);
            if (isLoading) {
              return;
            }
            pickSingleFile(event.dataTransfer.files);
          }}
        >
          <input
            type="file"
            accept=".xml,text/xml,application/xml"
            className="sr-only"
            onChange={(event) => {
              pickSingleFile(event.target.files);
              event.currentTarget.value = "";
            }}
            disabled={isLoading}
          />
          <span className="absolute left-0 top-0 inline-flex h-7 items-center rounded-br-md bg-[#0b5cab] px-3 text-[11px] font-semibold text-white shadow-sm">
            Click to Upload
          </span>
          <span className="w-full px-2 text-base font-semibold text-slate-900">
            {isLoading ? "Processing file..." : "Choose XML file"}
          </span>
          <span className="mt-1 w-full text-sm text-slate-600">
            {isLoading ? "Please wait..." : "or drag and drop it here"}
          </span>
        </label>
      )}

      {errorMessage ? (
        <p className="mt-2 rounded-md border border-red-200 bg-red-50 p-2 text-sm font-medium text-red-700">
          {errorMessage}
        </p>
      ) : null}
    </section>
  );
}
