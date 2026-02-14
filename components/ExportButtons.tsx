"use client";

type ExportButtonsProps = {
  disabled: boolean;
  onExportCsv: () => void;
  onExportExcel: () => void;
};

export function ExportButtons({ disabled, onExportCsv, onExportExcel }: ExportButtonsProps) {
  return (
    <section className="rounded-xl border border-[#dbe2ea] bg-white p-3 shadow-[0_8px_24px_-20px_rgba(15,23,42,0.35)] sm:p-3.5">
      <h2 className="text-base font-semibold text-slate-900">Export</h2>
      <p className="mt-1 text-sm text-slate-600">Download converted data as CSV or Excel.</p>

      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-md bg-[#0b5cab] px-3.5 py-1.5 text-sm font-semibold text-white shadow-[0_8px_16px_-12px_rgba(11,92,171,0.8)] transition hover:bg-[#094b8a] disabled:cursor-not-allowed disabled:bg-blue-200 disabled:text-blue-400"
          onClick={onExportCsv}
          disabled={disabled}
        >
          Export CSV
        </button>
        <button
          type="button"
          className="rounded-md border border-[#b7cbe0] bg-[#eff6ff] px-3.5 py-1.5 text-sm font-semibold text-[#0b5cab] transition hover:bg-[#dbeafe] disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
          onClick={onExportExcel}
          disabled={disabled}
        >
          Export Excel
        </button>
      </div>
    </section>
  );
}
